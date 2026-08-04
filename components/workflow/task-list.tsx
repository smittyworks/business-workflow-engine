'use client'

import { useState } from 'react'
import type { ResolvedTask } from '@/lib/engine/types'
import type { WorkflowStore } from '@/lib/workflow-store'
import { groupTasks } from '@/lib/workflow-store'
import { TaskCard } from './task-card'
import { TaskDetail } from './task-detail'
import { Separator } from '@/components/ui/separator'

interface TaskListProps {
  store: WorkflowStore
  userContext: {
    industry: string
    state: string
    city?: string
    businessStructure: string
  }
}

export function TaskList({ store, userContext }: TaskListProps) {
  const [selectedTask, setSelectedTask] = useState<ResolvedTask | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)

  const { workflow } = store
  const { active, locked, completed, skipped } = groupTasks(workflow.tasks)

  // Build a map of taskId → title for blocking tooltips
  const titleById = Object.fromEntries(workflow.tasks.map((t) => [t.id, t.title]))

  function getBlockingTitles(task: ResolvedTask) {
    const completedIds = new Set(
      workflow.tasks.filter((t) => t.status === 'completed').map((t) => t.id)
    )
    return (task.dependsOn ?? []).filter((id) => !completedIds.has(id)).map((id) => titleById[id] ?? id)
  }

  function handleDragStart(e: React.DragEvent, taskId: string) {
    setDraggingId(taskId)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', taskId)
  }

  function handleDrop(e: React.DragEvent, targetId: string) {
    e.preventDefault()
    if (!draggingId || draggingId === targetId) return
    const reorderable = active.filter((t) => t.reorderable)
    const targetIndex = reorderable.findIndex((t) => t.id === targetId)
    if (targetIndex === -1) return
    store.reorderTask(draggingId, targetIndex)
    setDraggingId(null)
  }

  function dragProps(task: ResolvedTask) {
    if (!task.reorderable) return undefined
    return {
      draggable: true,
      onDragStart: (e: React.DragEvent) => handleDragStart(e, task.id),
      onDragOver: (e: React.DragEvent) => e.preventDefault(),
      onDrop: (e: React.DragEvent) => handleDrop(e, task.id),
    }
  }

  return (
    <>
      <div className="space-y-6">
        {/* Active tasks */}
        {active.length > 0 && (
          <Section title="Up next" count={active.length}>
            {active.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                store={store}
                onClick={() => setSelectedTask(task)}
                dragProps={dragProps(task)}
              />
            ))}
          </Section>
        )}

        {/* Locked tasks */}
        {locked.length > 0 && (
          <Section title="Locked" count={locked.length} muted>
            {locked.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                store={store}
                onClick={() => setSelectedTask(task)}
                blockingTitles={getBlockingTitles(task)}
              />
            ))}
          </Section>
        )}

        {/* Completed tasks */}
        {completed.length > 0 && (
          <Section title="Completed" count={completed.length} muted collapsible>
            {completed.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                store={store}
                onClick={() => setSelectedTask(task)}
              />
            ))}
          </Section>
        )}

        {/* Skipped tasks */}
        {skipped.length > 0 && (
          <Section title="Skipped" count={skipped.length} muted collapsible>
            {skipped.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                store={store}
                onClick={() => setSelectedTask(task)}
              />
            ))}
          </Section>
        )}
      </div>

      <TaskDetail
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        store={store}
        userContext={userContext}
      />
    </>
  )
}

interface SectionProps {
  title: string
  count: number
  muted?: boolean
  collapsible?: boolean
  children: React.ReactNode
}

function Section({ title, count, muted, collapsible, children }: SectionProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className={`text-xs font-semibold uppercase tracking-wider ${muted ? 'text-muted-foreground' : 'text-foreground'}`}>
          {title}
        </span>
        <span className="text-xs text-muted-foreground">({count})</span>
        {collapsible && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="ml-auto text-xs text-muted-foreground hover:text-foreground"
          >
            {collapsed ? 'Show' : 'Hide'}
          </button>
        )}
      </div>
      <Separator />
      {!collapsed && <div className="space-y-2">{children}</div>}
    </div>
  )
}
