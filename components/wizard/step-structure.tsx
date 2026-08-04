'use client'

import { BUSINESS_STRUCTURES } from '@/lib/wizard'
import type { BusinessStructure } from '@/lib/engine/types'
import type { StepProps } from './step-props'
import { WizardNav } from './wizard-nav'
import { cn } from '@/lib/utils'

export function StepStructure({ answers, update, onNext, onBack }: StepProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {BUSINESS_STRUCTURES.map((structure) => (
          <button
            key={structure.value}
            onClick={() => update({ businessStructure: structure.value as BusinessStructure })}
            className={cn(
              'w-full rounded-md border px-4 py-3 text-left transition-colors',
              answers.businessStructure === structure.value
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border bg-muted hover:bg-accent'
            )}
          >
            <div className="text-sm font-medium">{structure.label}</div>
            <div className="mt-0.5 text-xs text-muted-foreground">{structure.description}</div>
          </button>
        ))}
      </div>
      <WizardNav onBack={onBack} onNext={onNext} canProceed={true} />
    </div>
  )
}
