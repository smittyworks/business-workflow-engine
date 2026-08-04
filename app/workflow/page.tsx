// Workflow page — task list built in issue #5
// For now, shows a confirmation that the wizard completed successfully.
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { UserContext } from '@/lib/engine/types'
import { WIZARD_STORAGE_KEY } from '@/lib/wizard'

export default function WorkflowPage() {
  const router = useRouter()
  const [context, setContext] = useState<UserContext | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('bwe-user-context')
    if (!saved) {
      router.replace('/')
      return
    }
    setContext(JSON.parse(saved) as UserContext)
  }, [router])

  if (!context) return null

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Your workflow is ready</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label="Industry" value={context.industry} />
          <Row label="State" value={context.state} />
          <Row label="City" value={context.city ?? '—'} />
          <Row label="Structure" value={context.businessStructure} />
          <Row
            label="Accepts credit cards"
            value={context.flags?.acceptsCreditCards ? 'Yes' : 'No'}
          />
          <p className="pt-2 text-muted-foreground">
            Task list UI coming in issue #5.
          </p>
          <button
            onClick={() => router.push('/')}
            className="text-xs text-muted-foreground underline underline-offset-2"
          >
            Start over
          </button>
        </CardContent>
      </Card>
    </div>
  )
}

function Row({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{String(value)}</span>
    </div>
  )
}
