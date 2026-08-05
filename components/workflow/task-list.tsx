'use client'

import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import type { ResolvedTask, WorkflowPhase } from '@/lib/engine/types'
import type { WorkflowStore } from '@/lib/workflow-store'
import { groupTasks } from '@/lib/workflow-store'
import { TaskCard } from './task-card'
import { TaskDetail } from './task-detail'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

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
  const { tasks, template } = workflow
  const phases = template.phases ?? []

  // Build a map of taskId → title for blocking tooltips
  const titleById = Object.fromEntries(tasks.map((t) => [t.id, t.title]))

  function getBlockingTitles(task: ResolvedTask) {
    const completedIds = new Set(
      tasks.filter((t) => t.status === 'completed').map((t) => t.id)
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
    const reorderable = tasks.filter((t) => t.reorderable)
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

  const sharedCardProps = (task: ResolvedTask) => ({
    task,
    store,
    onClick: () => setSelectedTask(task),
    dragProps: dragProps(task),
  })

  // — Phase-based layout —
  if (phases.length > 0) {
    // Group tasks by phase, preserving template order within each phase
    const tasksByPhase: Record<string, ResolvedTask[]> = {}
    const unphased: ResolvedTask[] = []
    for (const task of tasks) {
      if (task.phase) {
        if (!tasksByPhase[task.phase]) tasksByPhase[task.phase] = []
        tasksByPhase[task.phase].push(task)
      } else {
        unphased.push(task)
      }
    }

    return (
      <>
        <div className="space-y-3">
          {phases.map((phase) => {
            const phaseTasks = tasksByPhase[phase.id] ?? []
            if (phaseTasks.length === 0) return null
            return (
              <PhaseSection
                key={phase.id}
                phase={phase}
                tasks={phaseTasks}
                getBlockingTitles={getBlockingTitles}
                sharedCardProps={sharedCardProps}
              />
            )
          })}
          {unphased.length > 0 && (
            <FlatSection title="Other" tasks={unphased} getBlockingTitles={getBlockingTitles} sharedCardProps={sharedCardProps} />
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

  // — Fallback: status-based layout (templates without phases) —
  const { active, locked, completed, skipped } = groupTasks(tasks)

  return (
    <>
      <div className="space-y-6">
        {active.length > 0 && (
          <FlatSection title="Up next" tasks={active} getBlockingTitles={getBlockingTitles} sharedCardProps={sharedCardProps} />
        )}
        {locked.length > 0 && (
          <FlatSection title="Locked" tasks={locked} muted getBlockingTitles={getBlockingTitles} sharedCardProps={sharedCardProps} />
        )}
        {completed.length > 0 && (
          <FlatSection title="Completed" tasks={completed} muted collapsible getBlockingTitles={getBlockingTitles} sharedCardProps={sharedCardProps} />
        )}
        {skipped.length > 0 && (
          <FlatSection title="Skipped" tasks={skipped} muted collapsible getBlockingTitles={getBlockingTitles} sharedCardProps={sharedCardProps} />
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

// ─── Phase section ────────────────────────────────────────────────────────────

interface PhaseSectionProps {
  phase: WorkflowPhase
  tasks: ResolvedTask[]
  getBlockingTitles: (task: ResolvedTask) => string[]
  sharedCardProps: (task: ResolvedTask) => object
}

function PhaseSection({ phase, tasks, getBlockingTitles, sharedCardProps }: PhaseSectionProps) {
  const visibleTasks = tasks.filter((t) => !t.skipped)
  const doneTasks = visibleTasks.filter((t) => t.status === 'completed' || t.status === 'expired')
  const allDone = visibleTasks.length > 0 && doneTasks.length === visibleTasks.length
  const anyDone = doneTasks.length > 0

  const [collapsed, setCollapsed] = useState(allDone)

  return (
    <div className="rounded-lg border bg-card overflow-hidden">
      {/* Phase header */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-muted/40 transition-colors"
      >
        {/* Phase indicator */}
        <div className={cn(
          'w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors',
          allDone
            ? 'border-green-500 bg-green-500 text-white'
            : anyDone
              ? 'border-primary'
              : 'border-border'
        )}>
          {allDone && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
          {anyDone && !allDone && (
            <div className="w-2 h-2 rounded-full bg-primary" />
          )}
        </div>

        {/* Title + description */}
        <div className="flex-1 min-w-0">
          <span className={cn(
            'text-sm font-semibold leading-tight',
            allDone && 'text-muted-foreground'
          )}>
            {phase.title}
          </span>
          {phase.description && !collapsed && (
            <p className="text-xs text-muted-foreground mt-0.5">{phase.description}</p>
          )}
        </div>

        {/* Progress count */}
        <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
          {doneTasks.length}/{visibleTasks.length}
        </span>

        {/* Chevron */}
        <ChevronDown className={cn(
          'w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200',
          !collapsed && 'rotate-180'
        )} />
      </button>

      {/* Phase tasks */}
      {!collapsed && (
        <>
          <Separator />
          <div className="bg-muted/50 p-3 space-y-2">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                {...(sharedCardProps(task) as React.ComponentProps<typeof TaskCard>)}
                blockingTitles={task.unlocked ? undefined : getBlockingTitles(task)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ─── Flat section (fallback / legacy) ────────────────────────────────────────

interface FlatSectionProps {
  title: string
  tasks: ResolvedTask[]
  muted?: boolean
  collapsible?: boolean
  getBlockingTitles: (task: ResolvedTask) => string[]
  sharedCardProps: (task: ResolvedTask) => object
}

function FlatSection({ title, tasks, muted, collapsible, getBlockingTitles, sharedCardProps }: FlatSectionProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className={cn(
          'text-xs font-semibold uppercase tracking-wider',
          muted ? 'text-muted-foreground' : 'text-foreground'
        )}>
          {title}
        </span>
        <span className="text-xs text-muted-foreground">({tasks.length})</span>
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
      {!collapsed && (
        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              {...(sharedCardProps(task) as React.ComponentProps<typeof TaskCard>)}
              blockingTitles={task.unlocked ? undefined : getBlockingTitles(task)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
