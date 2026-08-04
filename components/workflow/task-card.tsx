'use client'

import type { ResolvedTask } from '@/lib/engine/types'
import type { WorkflowStore } from '@/lib/workflow-store'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { formatCost } from '@/lib/format'

interface TaskCardProps {
  task: ResolvedTask
  store: WorkflowStore
  onClick: () => void
  /** Tasks that must complete before this one unlocks */
  blockingTitles?: string[]
  /** Drag-and-drop props — only passed for reorderable tasks */
  dragProps?: {
    draggable: boolean
    onDragStart: (e: React.DragEvent) => void
    onDragOver: (e: React.DragEvent) => void
    onDrop: (e: React.DragEvent) => void
  }
}

export function TaskCard({ task, store, onClick, blockingTitles = [], dragProps }: TaskCardProps) {
  const isTerminal = task.status === 'completed' || task.status === 'expired'
  const isCompleted = task.status === 'completed'
  const isExpired = task.status === 'expired'
  const isInProgress = task.status === 'in_progress'
  const isWaiting = task.status === 'waiting'
  const isLocked = !task.unlocked && !isTerminal && !task.skipped
  const isSkipped = task.skipped

  const card = (
    <div
      {...dragProps}
      onClick={onClick}
      className={cn(
        'group flex items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors',
        isCompleted && 'border-green-500/30 bg-green-500/5 opacity-70',
        isExpired && 'border-red-400/30 bg-red-400/5 opacity-70',
        isWaiting && 'border-amber-400/30 bg-amber-400/5',
        isInProgress && 'border-blue-500/30 bg-blue-500/5',
        isSkipped && 'border-border bg-muted opacity-50',
        isLocked && 'cursor-not-allowed border-border bg-muted opacity-40',
        !isTerminal && !isSkipped && !isLocked &&
          'cursor-pointer border-border bg-card hover:bg-accent',
        dragProps?.draggable && 'cursor-grab active:cursor-grabbing',
      )}
    >
      {/* Checkbox / status indicator */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          if (isCompleted) store.setTaskStatus(task.id, 'not_started')
          else if (task.unlocked && !isTerminal) store.setTaskStatus(task.id, 'completed')
        }}
        disabled={isLocked || isSkipped || isExpired}
        className={cn(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
          isCompleted
            ? 'border-green-500 bg-green-500 text-white'
            : isExpired
              ? 'border-red-400 bg-red-400/20'
              : isWaiting
                ? 'border-amber-400 bg-amber-400/20'
                : isInProgress
                  ? 'border-blue-500 bg-blue-500/20'
                  : isLocked || isSkipped
                    ? 'border-muted-foreground/30'
                    : 'border-muted-foreground/50 hover:border-primary'
        )}
      >
        {isCompleted && (
          <svg className="h-3 w-3" fill="none" viewBox="0 0 12 12">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {isInProgress && <span className="h-2 w-2 rounded-full bg-blue-500" />}
        {isWaiting && <span className="h-2 w-2 rounded-full bg-amber-400" />}
      </button>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <span
            className={cn(
              'text-sm font-medium leading-snug',
              isCompleted && 'line-through text-muted-foreground',
              isSkipped && 'text-muted-foreground',
            )}
          >
            {task.title}
          </span>
          {dragProps?.draggable && (
            <span className="shrink-0 text-muted-foreground/40 text-xs select-none">⠿</span>
          )}
        </div>

        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
          {task.estimatedTime && <span>{task.estimatedTime}</span>}
          {task.estimatedCost !== undefined && (
            <span>{formatCost(task.estimatedCost)}</span>
          )}
          {task.recurring && <span>Recurring</span>}
          {isSkipped && <span className="text-amber-600 dark:text-amber-400">Skipped</span>}
          {isWaiting && (
            <span className="text-amber-600 dark:text-amber-400">
              {task.stateModel?.waitLabel ?? 'Waiting'}
            </span>
          )}
          {isInProgress && <span className="text-blue-600 dark:text-blue-400">In progress</span>}
          {isExpired && <span className="text-red-600 dark:text-red-400">Expired</span>}
        </div>
      </div>
    </div>
  )

  if (isLocked && blockingTitles.length > 0) {
    return (
      <Tooltip>
        <TooltipTrigger render={card} />
        <TooltipContent side="top" className="max-w-xs text-xs">
          <p className="font-medium">Waiting on:</p>
          <ul className="mt-1 space-y-0.5">
            {blockingTitles.map((t) => (
              <li key={t}>• {t}</li>
            ))}
          </ul>
        </TooltipContent>
      </Tooltip>
    )
  }

  return card
}
