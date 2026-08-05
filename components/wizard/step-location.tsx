'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { US_STATES, hasTemplate } from '@/lib/wizard'
import type { StepProps } from './step-props'
import { WizardNav } from './wizard-nav'

export function StepLocation({ answers, update, onNext, onBack }: StepProps) {
  const canProceed = answers.state.length > 0 && answers.city.trim().length > 0

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-sm font-medium">State</label>
        <Select value={answers.state} onValueChange={(v: string | null) => update({ state: v ?? '' })}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select your state..." />
          </SelectTrigger>
          <SelectContent>
            {US_STATES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">City</label>
        <input
          type="text"
          placeholder="e.g. Murrieta"
          value={answers.city}
          onChange={(e) => update({ city: e.target.value })}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <p className="text-xs text-muted-foreground">
          Used to determine city-specific license requirements.
        </p>
      </div>

      {answers.state && answers.industry && (
        <p className={`text-xs ${hasTemplate(answers.industry, answers.state) ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'}`}>
          {hasTemplate(answers.industry, answers.state)
            ? '✓ A template is available for this industry and state.'
            : 'No template yet for this combination — one may be coming soon.'}
        </p>
      )}

      <WizardNav onBack={onBack} onNext={onNext} canProceed={canProceed} />
    </div>
  )
}
