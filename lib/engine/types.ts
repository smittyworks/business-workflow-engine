export type BusinessStructure = 'sole_proprietor' | 'llc' | 's_corp' | 'c_corp' | 'partnership'

export type ConditionOperator = 'eq' | 'neq' | 'in' | 'not_in'

export interface TaskCondition {
  field: string
  operator: ConditionOperator
  value: unknown
}

export interface RecurringConfig {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
  dayOfWeek?: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  description?: string
}

export interface TaskLink {
  label: string
  url: string
}

export interface WorkflowTask {
  id: string
  title: string
  description?: string
  why?: string
  required?: boolean
  /** Task can be marked as not relevant and skipped by the user */
  skippable?: boolean
  /** Task can be manually reordered by the user relative to non-dependent siblings */
  reorderable?: boolean
  estimatedCost?: number | string
  estimatedTime?: string
  dependsOn?: string[]
  conditions?: TaskCondition[]
  recurring?: RecurringConfig
  links?: TaskLink[]
  resources?: string[]
  notes?: string[]
}

export interface WorkflowTemplate {
  id: string
  industry: string
  state: string
  city?: string | null
  county?: string | null
  businessStructures?: BusinessStructure[]
  version?: string
  tasks: WorkflowTask[]
}

export interface UserContext {
  industry: string
  state: string
  city?: string
  county?: string
  businessStructure: BusinessStructure
  /** Arbitrary key-value flags for condition evaluation (e.g. acceptsCreditCards: true) */
  flags?: Record<string, unknown>
}

export interface ResolvedTask extends WorkflowTask {
  /** Whether all dependsOn tasks have been completed */
  unlocked: boolean
  /** Whether the user has explicitly skipped this task */
  skipped: boolean
  /** Whether the user has completed this task */
  completed: boolean
  /** User-defined sort order override (null = use template order) */
  userOrder: number | null
}

export interface ResolvedWorkflow {
  template: WorkflowTemplate
  tasks: ResolvedTask[]
  totalEstimatedCost: number
  completedCost: number
}
