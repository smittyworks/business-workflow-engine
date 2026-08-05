'use client'

import { useState } from 'react'
import { useAuth, UserButton, SignInButton } from '@clerk/nextjs'
import type { ResolvedWorkflow } from '@/lib/engine/types'
import { formatCost } from '@/lib/format'
import { CostTracker } from './cost-tracker'

interface WorkflowHeaderProps {
  workflow: ResolvedWorkflow
  onReset: () => void
}

export function WorkflowHeader({ workflow, onReset }: WorkflowHeaderProps) {
  const { isSignedIn } = useAuth()
  const [costOpen, setCostOpen] = useState(false)
  const { tasks, totalEstimatedCost, completedCost } = workflow
  const total = tasks.length
  const done = tasks.filter((t) => t.status === 'completed').length
  const skipped = tasks.filter((t) => t.skipped).length
  const progressPct = total > 0 ? Math.round((done / (total - skipped)) * 100) : 0

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            {workflow.template.industry}
          </h1>
          <p className="text-sm text-muted-foreground">
            {workflow.template.state}
            {workflow.template.city ? ` · ${workflow.template.city}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isSignedIn ? (
            <UserButton />
          ) : (
            <SignInButton mode="modal">
              <button className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
                Sign in to save
              </button>
            </SignInButton>
          )}
          <button
            onClick={onReset}
            className="shrink-0 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            Start over
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{done} of {total - skipped} tasks complete</span>
          <span>{progressPct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Cost summary — click to open tracker */}
      {totalEstimatedCost > 0 && (
        <button
          onClick={() => setCostOpen(true)}
          className="flex w-full gap-4 rounded-lg border bg-card px-4 py-3 text-sm hover:bg-muted/50 transition-colors text-left"
        >
          <CostItem label="Total estimated" value={formatCost(totalEstimatedCost)} />
          <div className="w-px bg-border" />
          <CostItem label="Spent so far" value={formatCost(completedCost)} />
          <div className="w-px bg-border" />
          <CostItem label="Remaining" value={formatCost(totalEstimatedCost - completedCost)} />
        </button>
      )}

      <CostTracker open={costOpen} onClose={() => setCostOpen(false)} workflow={workflow} />
    </div>
  )
}

function CostItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex-1 text-center">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-0.5 font-medium">{value}</div>
    </div>
  )
}
