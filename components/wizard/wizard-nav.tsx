import { cn } from '@/lib/utils'

interface WizardNavProps {
  onBack: () => void
  onNext: () => void
  canProceed: boolean
  nextLabel?: string
}

export function WizardNav({
  onBack,
  onNext,
  canProceed,
  nextLabel = 'Continue',
}: WizardNavProps) {
  return (
    <div className="flex gap-2 pt-2">
      <button
        onClick={onBack}
        className="flex-1 rounded-md border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
      >
        Back
      </button>
      <button
        onClick={onNext}
        disabled={!canProceed}
        className={cn(
          'flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors',
          canProceed
            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
            : 'cursor-not-allowed bg-muted text-muted-foreground'
        )}
      >
        {nextLabel}
      </button>
    </div>
  )
}
