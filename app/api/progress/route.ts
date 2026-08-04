import { auth } from '@clerk/nextjs/server'
import { getDb } from '@/lib/db'
import type { TaskStatus } from '@/lib/engine/types'

export const runtime = 'nodejs'

export type ProgressRow = {
  status?: TaskStatus
  skipped?: boolean
  userOrder?: number
}

export type ProgressPayload = Record<string, ProgressRow>

// GET /api/progress?template=mobile-notary-ca
// Returns all task progress for the authenticated user + template.
// Returns { progress: {}, isNew: true } if no records exist yet (trigger migration).
export async function GET(req: Request) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const templateKey = searchParams.get('template')
  if (!templateKey) return Response.json({ error: 'Missing template' }, { status: 400 })

  const sql = getDb()
  const rows = await sql`
    SELECT task_id, status, skipped, user_order
    FROM task_progress
    WHERE clerk_user_id = ${userId} AND template_key = ${templateKey}
  `

  if (rows.length === 0) {
    return Response.json({ progress: {}, isNew: true })
  }

  const progress: ProgressPayload = {}
  for (const row of rows) {
    progress[row.task_id as string] = {
      status: row.status as TaskStatus,
      skipped: (row.skipped as boolean) || undefined,
      userOrder: row.user_order != null ? (row.user_order as number) : undefined,
    }
  }

  return Response.json({ progress, isNew: false })
}

// POST /api/progress
// Body: { templateKey: string, progress: ProgressPayload }
// Bulk-upserts all task progress rows.
export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const body = (await req.json()) as { templateKey: string; progress: ProgressPayload }
  const { templateKey, progress } = body

  if (!templateKey || !progress) {
    return Response.json({ error: 'Missing fields' }, { status: 400 })
  }

  const sql = getDb()
  const entries = Object.entries(progress)
  if (entries.length === 0) return Response.json({ ok: true })

  // Upsert each task row individually (Neon serverless doesn't support VALUES list nicely)
  await Promise.all(
    entries.map(([taskId, row]) =>
      sql`
        INSERT INTO task_progress (clerk_user_id, template_key, task_id, status, skipped, user_order)
        VALUES (
          ${userId},
          ${templateKey},
          ${taskId},
          ${row.status ?? 'not_started'},
          ${row.skipped ?? false},
          ${row.userOrder ?? null}
        )
        ON CONFLICT (clerk_user_id, template_key, task_id)
        DO UPDATE SET
          status = EXCLUDED.status,
          skipped = EXCLUDED.skipped,
          user_order = EXCLUDED.user_order,
          updated_at = NOW()
      `
    )
  )

  return Response.json({ ok: true })
}
