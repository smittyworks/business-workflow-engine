'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import type { ResolvedWorkflow, ResolvedTask } from '@/lib/engine/types'
import { formatCost } from '@/lib/format'
import { cn } from '@/lib/utils'

interface CostTrackerProps {
  open: boolean
  onClose: () => void
  workflow: ResolvedWorkflow
}

export function CostTracker({ open, onClose, workflow }: CostTrackerProps) {
  const { tasks, totalEstimatedCost, completedCost } = workflow

  const tasksWithCost = tasks
    .filter((t) => typeof t.estimatedCost === 'number' && (t.estimatedCost as number) > 0)
    .sort((a, b) => (b.estimatedCost as number) - (a.estimatedCost as number))

  const remaining = totalEstimatedCost - completedCost
  const spentPct = totalEstimatedCost > 0 ? (completedCost / totalEstimatedCost) * 100 : 0

  const completed = tasksWithCost.filter((t) => t.status === 'completed')
  const upcoming = tasksWithCost.filter((t) => t.status !== 'completed' && !t.skipped)
  const skipped = tasksWithCost.filter((t) => t.skipped)

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto px-6">
        <SheetHeader className="space-y-1">
          <SheetTitle className="text-xl">Cost Tracker</SheetTitle>
          <p className="text-sm text-muted-foreground">
            Estimated startup costs for {workflow.template.industry} in {workflow.template.state}
          </p>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-3">
            <SummaryCard
              label="Total estimated"
              value={formatCost(totalEstimatedCost)}
              subtle
            />
            <SummaryCard
              label="Spent so far"
              value={formatCost(completedCost)}
              highlight="green"
            />
            <SummaryCard
              label="Remaining"
              value={formatCost(remaining)}
              highlight="amber"
            />
          </div>

          {/* Progress bar */}
          {totalEstimatedCost > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{Math.round(spentPct)}% of estimated budget spent</span>
                <span>{formatCost(completedCost)} / {formatCost(totalEstimatedCost)}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${Math.min(spentPct, 100)}%` }}
                />
              </div>
            </div>
          )}

          {totalEstimatedCost === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No cost estimates found in this template.
            </p>
          )}

          {/* Completed costs */}
          {completed.length > 0 && (
            <CostSection title="Completed" tasks={completed} />
          )}

          {/* Upcoming costs */}
          {upcoming.length > 0 && (
            <>
              {completed.length > 0 && <Separator />}
              <CostSection title="Upcoming" tasks={upcoming} />
            </>
          )}

          {/* Skipped */}
          {skipped.length > 0 && (
            <>
              <Separator />
              <CostSection title="Skipped" tasks={skipped} muted />
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

function SummaryCard({
  label,
  value,
  subtle,
  highlight,
}: {
  label: string
  value: string
  subtle?: boolean
  highlight?: 'green' | 'amber'
}) {
  return (
    <div className={cn(
      'rounded-md px-3 py-2.5',
      subtle ? 'bg-muted' : highlight === 'green' ? 'bg-green-50 dark:bg-green-950/30' : 'bg-amber-50 dark:bg-amber-950/30'
    )}>
      <div className="text-xs text-muted-foreground truncate">{label}</div>
      <div className={cn(
        'mt-0.5 text-sm font-semibold tabular-nums',
        highlight === 'green' && 'text-green-700 dark:text-green-400',
        highlight === 'amber' && 'text-amber-700 dark:text-amber-400',
      )}>
        {value}
      </div>
    </div>
  )
}

function CostSection({
  title,
  tasks,
  muted,
}: {
  title: string
  tasks: ResolvedTask[]
  muted?: boolean
}) {
  const total = tasks.reduce((sum, t) => sum + (t.estimatedCost as number), 0)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className={cn(
          'text-xs font-semibold uppercase tracking-wider',
          muted ? 'text-muted-foreground' : 'text-foreground'
        )}>
          {title}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">{formatCost(total)}</span>
      </div>
      <div className="space-y-1">
        {tasks.map((task) => (
          <CostRow key={task.id} task={task} />
        ))}
      </div>
    </div>
  )
}

function CostRow({ task }: { task: ResolvedTask }) {
  const cost = task.estimatedCost as number

  return (
    <div className="flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm hover:bg-muted/60 transition-colors">
      <div className="flex items-center gap-2 min-w-0">
        {task.status === 'completed' && (
          <span className="shrink-0 text-green-600 dark:text-green-400">✓</span>
        )}
        {task.skipped && (
          <span className="shrink-0 text-muted-foreground">–</span>
        )}
        {task.status !== 'completed' && !task.skipped && (
          <span className="shrink-0 w-3.5" />
        )}
        <span className={cn(
          'truncate',
          task.skipped && 'line-through text-muted-foreground',
          task.status === 'completed' && 'text-muted-foreground',
        )}>
          {task.title}
        </span>
        {!task.unlocked && !task.skipped && task.status !== 'completed' && (
          <Badge variant="outline" className="shrink-0 text-xs py-0">Locked</Badge>
        )}
        {task.recurring && (
          <Badge variant="outline" className="shrink-0 text-xs py-0">Recurring</Badge>
        )}
      </div>
      <span className="shrink-0 tabular-nums text-muted-foreground font-medium">
        {formatCost(cost)}
      </span>
    </div>
  )
}
