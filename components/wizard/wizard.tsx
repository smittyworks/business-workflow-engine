'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { StepIndustry } from './step-industry'
import { StepLocation } from './step-location'
import { StepStructure } from './step-structure'
import { StepPayments } from './step-payments'
import {
  type WizardAnswers,
  WIZARD_STORAGE_KEY,
  wizardAnswersToUserContext,
} from '@/lib/wizard'

const STEPS = ['Industry', 'Location', 'Business Structure', 'Payments'] as const
type Step = (typeof STEPS)[number]

const DEFAULT_ANSWERS: WizardAnswers = {
  industry: '',
  state: '',
  city: '',
  businessStructure: 'sole_proprietor',
  acceptsCreditCards: false,
}

export function Wizard() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<WizardAnswers>(DEFAULT_ANSWERS)

  useEffect(() => {
    const saved = localStorage.getItem(WIZARD_STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as WizardAnswers
        setAnswers(parsed)
      } catch {
        // ignore corrupt storage
      }
    }
  }, [])

  function update(patch: Partial<WizardAnswers>) {
    setAnswers((prev) => ({ ...prev, ...patch }))
  }

  function next() {
    setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0))
  }

  function submit() {
    localStorage.setItem(WIZARD_STORAGE_KEY, JSON.stringify(answers))
    // Store user context for the workflow page
    const context = wizardAnswersToUserContext(answers)
    localStorage.setItem('bwe-user-context', JSON.stringify(context))
    router.push('/workflow')
  }

  const progress = ((step + 1) / STEPS.length) * 100
  const isLastStep = step === STEPS.length - 1

  const stepProps = { answers, update, onNext: next, onBack: back }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-6">
        {/* Header */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Build your business workflow</h1>
          <p className="text-sm text-muted-foreground">
            Answer a few questions to get your personalized launch checklist.
          </p>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{STEPS[step]}</span>
            <span>
              Step {step + 1} of {STEPS.length}
            </span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        {/* Step card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{STEP_TITLES[step]}</CardTitle>
            <CardDescription>{STEP_DESCRIPTIONS[step]}</CardDescription>
          </CardHeader>
          <CardContent>
            {step === 0 && <StepIndustry {...stepProps} />}
            {step === 1 && <StepLocation {...stepProps} />}
            {step === 2 && <StepStructure {...stepProps} />}
            {step === 3 && (
              <StepPayments {...stepProps} onSubmit={submit} isLastStep={isLastStep} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

const STEP_TITLES: Record<number, string> = {
  0: "What kind of business are you starting?",
  1: "Where are you located?",
  2: "How will you structure your business?",
  3: "Will you accept credit cards?",
}

const STEP_DESCRIPTIONS: Record<number, string> = {
  0: "We'll find the right workflow template for your industry.",
  1: "Your location determines which licenses and permits apply to you.",
  2: "This affects which legal formation tasks appear in your workflow.",
  3: "This determines which payment processing tasks to include.",
}
