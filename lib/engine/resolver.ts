import type {
  WorkflowTemplate,
  WorkflowTask,
  UserContext,
  ResolvedTask,
  ResolvedWorkflow,
  TaskCondition,
  TaskStatus,
} from './types'

/**
 * Evaluates a single condition against the user context.
 */
function evaluateCondition(condition: TaskCondition, context: UserContext): boolean {
  const fields: Record<string, unknown> = {
    businessStructure: context.businessStructure,
    state: context.state,
    city: context.city,
    county: context.county,
    ...context.flags,
  }

  const actual = fields[condition.field]

  switch (condition.operator) {
    case 'eq':
      return actual === condition.value
    case 'neq':
      return actual !== condition.value
    case 'in':
      return Array.isArray(condition.value) && condition.value.includes(actual)
    case 'not_in':
      return Array.isArray(condition.value) && !condition.value.includes(actual)
    default:
      return true
  }
}

/**
 * Returns true if all conditions on a task pass for the given user context.
 */
function taskIsVisible(task: WorkflowTask, context: UserContext): boolean {
  if (!task.conditions || task.conditions.length === 0) return true
  return task.conditions.every((c) => evaluateCondition(c, context))
}

/**
 * Resolves a workflow template against a user context and their current progress.
 *
 * @param template - The raw workflow template
 * @param context  - The user's business profile
 * @param progress - Map of taskId → { status, skipped, userOrder }
 */
export function resolveWorkflow(
  template: WorkflowTemplate,
  context: UserContext,
  progress: Record<string, { status?: TaskStatus; skipped?: boolean; userOrder?: number }> = {}
): ResolvedWorkflow {
  const completedIds = new Set(
    Object.entries(progress)
      .filter(([, p]) => p.status === 'completed')
      .map(([id]) => id)
  )

  // Filter to tasks that are visible given user context
  const visibleTasks = template.tasks.filter((t) => taskIsVisible(t, context))
  const visibleIds = new Set(visibleTasks.map((t) => t.id))

  const resolvedTasks: ResolvedTask[] = visibleTasks.map((task) => {
    const taskProgress = progress[task.id] ?? {}
    const deps = (task.dependsOn ?? []).filter((id) => visibleIds.has(id))
    const unlocked = deps.every((id) => completedIds.has(id))

    return {
      ...task,
      unlocked,
      skipped: taskProgress.skipped ?? false,
      status: taskProgress.status ?? 'not_started',
      userOrder: taskProgress.userOrder ?? null,
    }
  })

  // Sort: respect userOrder overrides for reorderable tasks, then fall back to template order
  resolvedTasks.sort((a, b) => {
    if (a.userOrder !== null && b.userOrder !== null) return a.userOrder - b.userOrder
    if (a.userOrder !== null) return -1
    if (b.userOrder !== null) return 1
    return 0 // preserve original array order
  })

  // Cost summary (numeric costs only)
  const numericCost = (cost: number | string | undefined) =>
    typeof cost === 'number' ? cost : 0

  const totalEstimatedCost = resolvedTasks.reduce(
    (sum, t) => sum + numericCost(t.estimatedCost),
    0
  )
  const completedCost = resolvedTasks
    .filter((t) => t.status === 'completed')
    .reduce((sum, t) => sum + numericCost(t.estimatedCost), 0)

  return { template, tasks: resolvedTasks, totalEstimatedCost, completedCost }
}
