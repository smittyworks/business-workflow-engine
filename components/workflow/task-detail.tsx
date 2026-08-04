'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import type { ResolvedTask, TaskStatus } from '@/lib/engine/types'
import { effectiveStates, statusLabel } from '@/lib/engine/types'
import type { WorkflowStore } from '@/lib/workflow-store'
import { formatCost } from '@/lib/format'
import { cn } from '@/lib/utils'

interface TaskDetailProps {
  task: ResolvedTask | null
  onClose: () => void
  store: WorkflowStore
}

export function TaskDetail({ task, onClose, store }: TaskDetailProps) {
  if (!task) return null

  const isTerminal = task.status === 'completed' || task.status === 'expired'
  const states = effectiveStates(task)
  const hasRichStates = states.length > 2 || !!task.stateModel

  return (
    <Sheet open={!!task} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader className="space-y-2">
          <div className="flex flex-wrap gap-1.5 pt-1">
            {task.required && <Badge variant="secondary">Required</Badge>}
            {task.recurring && <Badge variant="outline">Recurring</Badge>}
            {task.status === 'completed' && <Badge className="bg-green-600 text-white">Completed</Badge>}
            {task.status === 'expired' && <Badge className="bg-red-500 text-white">Expired</Badge>}
            {task.status === 'in_progress' && <Badge className="bg-blue-600 text-white">In Progress</Badge>}
            {task.status === 'waiting' && (
              <Badge variant="outline" className="border-amber-400 text-amber-600">
                {task.stateModel?.waitLabel ?? 'Waiting'}
              </Badge>
            )}
            {task.skipped && <Badge variant="outline">Skipped</Badge>}
            {!task.unlocked && <Badge variant="destructive">Locked</Badge>}
          </div>
          <SheetTitle className="text-xl leading-snug">{task.title}</SheetTitle>
          {task.description && (
            <SheetDescription className="text-sm leading-relaxed">
              {task.description}
            </SheetDescription>
          )}
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Meta */}
          <div className="grid grid-cols-2 gap-3">
            {task.estimatedCost !== undefined && (
              <MetaItem label="Estimated cost" value={formatCost(task.estimatedCost)} />
            )}
            {task.estimatedTime && (
              <MetaItem label="Estimated time" value={task.estimatedTime} />
            )}
          </div>

          {/* Why */}
          {task.why && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Why this matters
              </h3>
              <p className="text-sm leading-relaxed">{task.why}</p>
            </div>
          )}

          {/* Recurring */}
          {task.recurring && (
            <div className="rounded-md bg-muted px-4 py-3 text-sm">
              <span className="font-medium">Recurring: </span>
              {task.recurring.description ??
                `Every ${task.recurring.dayOfWeek ?? task.recurring.frequency}`}
            </div>
          )}

          {/* Links */}
          {task.links && task.links.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Resources
              </h3>
              <ul className="space-y-1">
                {task.links.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary underline underline-offset-2 hover:opacity-80"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Notes */}
          {task.notes && task.notes.length > 0 && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Notes
              </h3>
              <ul className="space-y-1.5 text-sm">
                {task.notes.map((note, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-0.5 text-muted-foreground">•</span>
                    <span className="leading-relaxed">{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Separator />

          {/* Actions */}
          <div className="space-y-2">
            {task.unlocked && !task.skipped && !isTerminal && hasRichStates && (
              <div className="grid gap-2">
                {states.map((s: TaskStatus) => (
                  <button
                    key={s}
                    onClick={() => {
                      store.setTaskStatus(task.id, s)
                      if (s === 'completed') onClose()
                    }}
                    disabled={task.status === s}
                    className={cn(
                      'w-full rounded-md border px-4 py-2.5 text-sm font-medium transition-colors',
                      task.status === s
                        ? 'border-primary bg-primary/10 text-primary cursor-default'
                        : 'border-border hover:bg-muted'
                    )}
                  >
                    {statusLabel(s, task.stateModel?.waitLabel)}
                  </button>
                ))}
              </div>
            )}

            {task.unlocked && !task.skipped && !isTerminal && !hasRichStates && (
              <button
                onClick={() => { store.setTaskStatus(task.id, 'completed'); onClose() }}
                className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Mark as complete
              </button>
            )}

            {task.status === 'completed' && (
              <button
                onClick={() => store.setTaskStatus(task.id, 'not_started')}
                className="w-full rounded-md border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
              >
                Mark as incomplete
              </button>
            )}

            {task.skippable && !task.skipped && !isTerminal && (
              <button
                onClick={() => { store.skipTask(task.id); onClose() }}
                className="w-full rounded-md border border-border px-4 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted"
              >
                Skip — not relevant to me
              </button>
            )}

            {task.skipped && (
              <button
                onClick={() => store.unskipTask(task.id)}
                className="w-full rounded-md border border-border px-4 py-2.5 text-sm transition-colors hover:bg-muted"
              >
                Restore task
              </button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted px-3 py-2.5">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-sm font-medium">{value}</div>
    </div>
  )
}
