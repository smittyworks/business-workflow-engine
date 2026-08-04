import { auth } from '@clerk/nextjs/server'
import { getDb } from '@/lib/db'

export const runtime = 'nodejs'

// POST /api/workflow-context
// Registers the user's workflow context (wizard answers) on first sign-in.
// Safe to call multiple times — uses upsert.
export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Unauthorized' }, { status: 401 })

  const body = (await req.json()) as {
    templateKey: string
    wizardAnswers: Record<string, unknown>
  }
  const { templateKey, wizardAnswers } = body

  if (!templateKey) return Response.json({ error: 'Missing templateKey' }, { status: 400 })

  const sql = getDb()
  await sql`
    INSERT INTO user_workflows (clerk_user_id, template_key, wizard_answers)
    VALUES (${userId}, ${templateKey}, ${JSON.stringify(wizardAnswers)})
    ON CONFLICT (clerk_user_id, template_key)
    DO UPDATE SET wizard_answers = EXCLUDED.wizard_answers, updated_at = NOW()
  `

  return Response.json({ ok: true })
}
