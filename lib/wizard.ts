import type { BusinessStructure, UserContext } from '@/lib/engine/types'

export interface WizardAnswers {
  industry: string
  state: string
  city: string
  businessStructure: BusinessStructure
  acceptsCreditCards: boolean
}

export const INDUSTRIES = [
  'Mobile Notary',
  'Pressure Washing',
  'Lawn Care',
  'Cleaning Service',
  'Handyman',
  'Photographer',
  'Food Truck',
  'HVAC',
  'Realtor',
  'CPA',
] as const

export const US_STATES = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' },
] as const

export const BUSINESS_STRUCTURES: { value: BusinessStructure; label: string; description: string }[] =
  [
    {
      value: 'sole_proprietor',
      label: 'Sole Proprietor',
      description: 'Simplest structure — no formation filing required. You and the business are legally the same.',
    },
    {
      value: 'llc',
      label: 'LLC',
      description: 'Separates personal and business liability. Requires state filing and annual fees.',
    },
    {
      value: 's_corp',
      label: 'S-Corp',
      description: 'Tax advantages at higher income levels. More complex to set up and maintain.',
    },
  ]

// Map of available templates: "industry|STATE" → true
// Used by the wizard to show which combinations have a template ready.
export const AVAILABLE_TEMPLATES: Record<string, true> = {
  'Mobile Notary|CA': true,
  'Pressure Washing|TX': true,
}

export function hasTemplate(industry: string, state: string): boolean {
  return AVAILABLE_TEMPLATES[`${industry}|${state}`] === true
}

export const WIZARD_STORAGE_KEY = 'bwe-wizard-answers'

export function wizardAnswersToUserContext(answers: WizardAnswers): UserContext {
  return {
    industry: answers.industry,
    state: answers.state,
    city: answers.city,
    businessStructure: answers.businessStructure,
    flags: {
      acceptsCreditCards: answers.acceptsCreditCards,
    },
  }
}
