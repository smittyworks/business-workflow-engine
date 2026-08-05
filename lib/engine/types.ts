export type BusinessStructure = 'sole_proprietor' | 'llc' | 's_corp' | 'c_corp' | 'partnership'

export type ConditionOperator = 'eq' | 'neq' | 'in' | 'not_in'

export type TaskStatus =
  | 'not_started'
  | 'in_progress'
  | 'waiting'
  | 'completed'
  | 'expired'

export interface TaskStateModel {
  /** Ordered list of valid statuses for this task. Must include 'not_started' and at least one terminal state. */
  states: TaskStatus[]
  /** Human-readable label shown when status is 'waiting' */
  waitLabel?: string
}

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

export interface TaskAiMetadata {
  explanation?: string
  commonQuestions?: string[]
  commonMistakes?: string[]
  tips?: string[]
}

export interface WorkflowTask {
  id: string
  phase?: string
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
  stateModel?: TaskStateModel
  ai?: TaskAiMetadata
  links?: TaskLink[]
  resources?: string[]
  notes?: string[]
}

export interface WorkflowPhase {
  id: string
  title: string
  description?: string
}

export interface WorkflowTemplate {
  id: string
  industry: string
  state: string
  city?: string | null
  county?: string | null
  businessStructures?: BusinessStructure[]
  version?: string
  phases?: WorkflowPhase[]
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
  /** Current lifecycle status of this task */
  status: TaskStatus
  /** User-defined sort order override (null = use template order) */
  userOrder: number | null
}

export interface ResolvedWorkflow {
  template: WorkflowTemplate
  tasks: ResolvedTask[]
  totalEstimatedCost: number
  completedCost: number
}

/** Returns the effective states for a task (falls back to two-state model). */
export function effectiveStates(task: WorkflowTask): TaskStatus[] {
  return task.stateModel?.states ?? ['not_started', 'completed']
}

export function statusLabel(status: TaskStatus, waitLabel?: string): string {
  switch (status) {
    case 'not_started': return 'Not started'
    case 'in_progress': return 'Mark as in progress'
    case 'waiting': return waitLabel ?? 'Mark as waiting'
    case 'completed': return 'Mark as complete'
    case 'expired': return 'Mark as expired'
  }
}
