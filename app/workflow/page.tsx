'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { UserContext } from '@/lib/engine/types'
import type { WorkflowTemplate } from '@/lib/engine/types'
import { useWorkflowStore } from '@/lib/workflow-store'
import { WorkflowHeader } from '@/components/workflow/workflow-header'
import { TaskList } from '@/components/workflow/task-list'
import { WIZARD_STORAGE_KEY } from '@/lib/wizard'

export default function WorkflowPage() {
  const router = useRouter()
  const [context, setContext] = useState<UserContext | null>(null)
  const [template, setTemplate] = useState<WorkflowTemplate | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const savedContext = localStorage.getItem('bwe-user-context')
    if (!savedContext) {
      router.replace('/')
      return
    }

    const ctx = JSON.parse(savedContext) as UserContext
    setContext(ctx)

    // Load the matching template based on industry + state
    const templateId = resolveTemplateId(ctx.industry, ctx.state)
    import(`@/templates/${templateId}.json`)
      .then((mod) => setTemplate(mod.default as WorkflowTemplate))
      .catch(() =>
        setError(
          `No template found for ${ctx.industry} in ${ctx.state}. More templates coming soon.`
        )
      )
  }, [router])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md space-y-4 text-center">
          <p className="text-muted-foreground">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="text-sm underline underline-offset-2"
          >
            Go back and choose a different industry
          </button>
        </div>
      </div>
    )
  }

  if (!context || !template) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading your workflow...</p>
      </div>
    )
  }

  return <WorkflowView context={context} template={template} />
}

function WorkflowView({
  context,
  template,
}: {
  context: UserContext
  template: WorkflowTemplate
}) {
  const router = useRouter()
  const store = useWorkflowStore(template, context)

  function handleReset() {
    localStorage.removeItem('bwe-user-context')
    localStorage.removeItem(WIZARD_STORAGE_KEY)
    localStorage.removeItem('bwe-task-progress')
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-4 py-8 space-y-8">
        <WorkflowHeader workflow={store.workflow} onReset={handleReset} />
        <TaskList
          store={store}
          userContext={{
            industry: context.industry,
            state: context.state,
            city: context.city,
            businessStructure: context.businessStructure,
          }}
        />
      </div>
    </div>
  )
}

/**
 * Maps industry + state to a template file ID.
 * Extend this as more templates are added.
 */
function resolveTemplateId(industry: string, state: string): string {
  const normalized = industry.toLowerCase().replace(/\s+/g, '-')
  const st = state.toLowerCase()
  return `${normalized}-${st}`
}
