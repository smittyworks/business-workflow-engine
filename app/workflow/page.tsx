'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@clerk/nextjs'
import type { UserContext, WorkflowTemplate } from '@/lib/engine/types'
import { useWorkflowStore, loadLocalProgress } from '@/lib/workflow-store'
import type { TaskProgress } from '@/lib/workflow-store'
import { WorkflowHeader } from '@/components/workflow/workflow-header'
import { TaskList } from '@/components/workflow/task-list'
import { WIZARD_STORAGE_KEY } from '@/lib/wizard'

async function registerUserContext(templateKey: string, context: UserContext) {
  try {
    const wizardAnswers = JSON.parse(localStorage.getItem(WIZARD_STORAGE_KEY) ?? '{}')
    const res = await fetch('/api/workflow-context', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateKey, wizardAnswers }),
    })
    if (!res.ok) {
      const text = await res.text()
      console.error(`[BWE] workflow-context register failed ${res.status}:`, text)
    }
  } catch (err) {
    console.error('[BWE] workflow-context register error:', err)
  }
}

export default function WorkflowPage() {
  const router = useRouter()
  const { isLoaded, isSignedIn } = useAuth()
  const [context, setContext] = useState<UserContext | null>(null)
  const [template, setTemplate] = useState<WorkflowTemplate | null>(null)
  const [templateKey, setTemplateKey] = useState<string | null>(null)
  const [initialProgress, setInitialProgress] = useState<TaskProgress | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const savedContext = localStorage.getItem('bwe-user-context')
    if (!savedContext) {
      router.replace('/')
      return
    }

    const ctx = JSON.parse(savedContext) as UserContext
    setContext(ctx)

    const key = resolveTemplateId(ctx.industry, ctx.state)
    setTemplateKey(key)

    import(`@/templates/${key}.json`)
      .then((mod) => setTemplate(mod.default as WorkflowTemplate))
      .catch(() =>
        setError(
          `No template found for ${ctx.industry} in ${ctx.state}. More templates coming soon.`
        )
      )
  }, [router])

  // Load progress: from DB for signed-in users, from localStorage for guests
  useEffect(() => {
    if (!isLoaded || !templateKey) return

    if (!isSignedIn) {
      // Guest — use localStorage directly
      setInitialProgress(loadLocalProgress())
      return
    }

    // Authenticated — register context and load progress from DB
    registerUserContext(templateKey, context!)

    fetch(`/api/progress?template=${encodeURIComponent(templateKey)}`)
      .then((r) => r.json())
      .then((data: { progress: TaskProgress; isNew: boolean }) => {
        if (data.isNew) {
          // First login — migrate localStorage progress to DB
          const local = loadLocalProgress()
          if (Object.keys(local).length > 0) {
            fetch('/api/progress', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ templateKey, progress: local }),
            })
              .then((r) => { if (!r.ok) r.text().then((t) => console.error('[BWE] migrate failed:', t)) })
              .catch((err) => console.error('[BWE] migrate error:', err))
          }
          setInitialProgress(local)
        } else {
          setInitialProgress(data.progress)
        }
      })
      .catch((err) => {
        console.error('[BWE] load progress error:', err)
        setInitialProgress(loadLocalProgress())
      })
  }, [isLoaded, isSignedIn, templateKey])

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

  if (!context || !template || !initialProgress) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading your workflow...</p>
      </div>
    )
  }

  return (
    <WorkflowView
      context={context}
      template={template}
      templateKey={templateKey!}
      initialProgress={initialProgress}
    />
  )
}

function WorkflowView({
  context,
  template,
  templateKey,
  initialProgress,
}: {
  context: UserContext
  template: WorkflowTemplate
  templateKey: string
  initialProgress: TaskProgress
}) {
  const router = useRouter()
  const store = useWorkflowStore(template, context, initialProgress, templateKey)

  function handleReset() {
    store.resetProgress()
    localStorage.removeItem('bwe-user-context')
    localStorage.removeItem(WIZARD_STORAGE_KEY)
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

function resolveTemplateId(industry: string, state: string): string {
  const normalized = industry.toLowerCase().replace(/\s+/g, '-')
  const st = state.toLowerCase()
  return `${normalized}-${st}`
}
