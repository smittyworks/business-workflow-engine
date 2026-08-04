'use client'

import { useState } from 'react'
import { INDUSTRIES } from '@/lib/wizard'
import type { StepProps } from './step-props'
import { cn } from '@/lib/utils'

export function StepIndustry({ answers, update, onNext }: StepProps) {
  const [query, setQuery] = useState('')

  const filtered = INDUSTRIES.filter((i) =>
    i.toLowerCase().includes(query.toLowerCase())
  )

  function select(industry: string) {
    update({ industry })
    onNext()
  }

  return (
    <div className="space-y-3">
      <input
        type="text"
        placeholder="Search industries..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        autoFocus
      />
      <div className="space-y-1.5">
        {filtered.map((industry) => (
          <button
            key={industry}
            onClick={() => select(industry)}
            className={cn(
              'w-full rounded-md px-3 py-2.5 text-left text-sm transition-colors',
              answers.industry === industry
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-accent hover:text-accent-foreground'
            )}
          >
            {industry}
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No industries match &ldquo;{query}&rdquo;
          </p>
        )}
      </div>
    </div>
  )
}
