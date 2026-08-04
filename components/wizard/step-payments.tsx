'use client'

import type { StepProps } from './step-props'
import { WizardNav } from './wizard-nav'
import { cn } from '@/lib/utils'

interface StepPaymentsProps extends StepProps {
  onSubmit: () => void
  isLastStep: boolean
}

export function StepPayments({ answers, update, onBack, onSubmit }: StepPaymentsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {[
          {
            value: true,
            label: 'Yes',
            description: "I'll accept credit and debit card payments from clients.",
          },
          {
            value: false,
            label: 'No',
            description: "I'll use cash, check, Venmo, or Zelle only.",
          },
        ].map((option) => (
          <button
            key={String(option.value)}
            onClick={() => update({ acceptsCreditCards: option.value })}
            className={cn(
              'w-full rounded-md border px-4 py-3 text-left transition-colors',
              answers.acceptsCreditCards === option.value
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border bg-muted hover:bg-accent'
            )}
          >
            <div className="text-sm font-medium">{option.label}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{option.description}</div>
          </button>
        ))}
      </div>

      <WizardNav
        onBack={onBack}
        onNext={onSubmit}
        canProceed={true}
        nextLabel="Build my workflow"
      />
    </div>
  )
}
