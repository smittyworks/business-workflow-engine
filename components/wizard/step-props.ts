import type { WizardAnswers } from '@/lib/wizard'

export interface StepProps {
  answers: WizardAnswers
  update: (patch: Partial<WizardAnswers>) => void
  onNext: () => void
  onBack: () => void
}
