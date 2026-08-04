'use client'

import { useState, useCallback } from 'react'
import type { ResolvedWorkflow, ResolvedTask, TaskStatus } from '@/lib/engine/types'
import { resolveWorkflow } from '@/lib/engine/resolver'
import type { WorkflowTemplate, UserContext } from '@/lib/engine/types'

export type TaskProgress = Record<
  string,
  { status?: TaskStatus; skipped?: boolean; userOrder?: number }
>

const PROGRESS_KEY = 'bwe-task-progress'

function loadProgress(): TaskProgress {
  if (typeof window === 'undefined') return {}
  try {
    const raw = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}') as Record<
      string,
      { completed?: boolean; status?: TaskStatus; skipped?: boolean; userOrder?: number }
    >
    // Migrate old boolean completed → status
    const migrated: TaskProgress = {}
    for (const [id, entry] of Object.entries(raw)) {
      migrated[id] = {
        status: entry.status ?? (entry.completed ? 'completed' : undefined),
        skipped: entry.skipped,
        userOrder: entry.userOrder,
      }
    }
    return migrated
  } catch {
    return {}
  }
}

function saveProgress(progress: TaskProgress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress))
}

export function useWorkflowStore(template: WorkflowTemplate, context: UserContext) {
  const [progress, setProgress] = useState<TaskProgress>(() => loadProgress())

  const workflow: ResolvedWorkflow = resolveWorkflow(template, context, progress)

  const updateProgress = useCallback(
    (taskId: string, patch: { status?: TaskStatus; skipped?: boolean; userOrder?: number }) => {
      setProgress((prev) => {
        const next = { ...prev, [taskId]: { ...prev[taskId], ...patch } }
        saveProgress(next)
        return next
      })
    },
    []
  )

  function setTaskStatus(taskId: string, status: TaskStatus) {
    updateProgress(taskId, { status, skipped: false })
  }

  function skipTask(taskId: string) {
    updateProgress(taskId, { skipped: true, status: 'not_started' })
  }

  function unskipTask(taskId: string) {
    updateProgress(taskId, { skipped: false })
  }

  function reorderTask(taskId: string, newIndex: number) {
    const reorderable = workflow.tasks.filter(
      (t) =>
        t.reorderable &&
        !t.skipped &&
        t.status !== 'completed' &&
        t.status !== 'expired'
    )
    const withoutCurrent = reorderable.filter((t) => t.id !== taskId)
    const reordered = [
      ...withoutCurrent.slice(0, newIndex),
      workflow.tasks.find((t) => t.id === taskId)!,
      ...withoutCurrent.slice(newIndex),
    ]
    reordered.forEach((task, i) => {
      updateProgress(task.id, { userOrder: i })
    })
  }

  function resetProgress() {
    setProgress({})
    localStorage.removeItem(PROGRESS_KEY)
  }

  return { workflow, setTaskStatus, skipTask, unskipTask, reorderTask, resetProgress }
}

export type WorkflowStore = ReturnType<typeof useWorkflowStore>

// Group tasks by status for rendering
export function groupTasks(tasks: ResolvedTask[]) {
  const isTerminal = (t: ResolvedTask) => t.status === 'completed' || t.status === 'expired'
  const active = tasks.filter((t) => !t.skipped && !isTerminal(t) && t.unlocked)
  const locked = tasks.filter((t) => !t.skipped && !isTerminal(t) && !t.unlocked)
  const completed = tasks.filter((t) => isTerminal(t))
  const skipped = tasks.filter((t) => t.skipped)
  return { active, locked, completed, skipped }
}
