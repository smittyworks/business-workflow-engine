import { anthropic } from '@ai-sdk/anthropic'
import { streamText } from 'ai'
import type { TaskAiMetadata } from '@/lib/engine/types'

export const runtime = 'nodejs'

interface ExplainRequest {
  task: {
    title: string
    description?: string
    why?: string
    notes?: string[]
    ai?: TaskAiMetadata
  }
  context: {
    industry: string
    state: string
    city?: string
    businessStructure: string
  }
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response('ANTHROPIC_API_KEY is not set', { status: 500 })
  }

  const body = (await req.json()) as ExplainRequest
  const { task, context } = body

  const seedContext = buildSeedContext(task.ai)

  const prompt = `The user is starting a ${context.industry} business in ${context.city ?? context.state}, ${context.state} as a ${formatStructure(context.businessStructure)}.

They are working on this task: "${task.title}"

${task.why ? `Why it matters: ${task.why}` : ''}
${task.description ? `Details: ${task.description}` : ''}
${seedContext}

In under 200 words, explain:
1. Why this task matters for their specific situation
2. What they should have ready before doing it
3. The most common mistake to avoid

Be direct and practical. No fluff. Use plain language.`

  const result = streamText({
    model: anthropic('claude-haiku-4-5-20251001'),
    prompt,
  })

  return result.toTextStreamResponse()
}

function formatStructure(structure: string): string {
  const map: Record<string, string> = {
    sole_proprietor: 'Sole Proprietor',
    llc: 'LLC',
    s_corp: 'S-Corp',
    c_corp: 'C-Corp',
    partnership: 'Partnership',
  }
  return map[structure] ?? structure
}

function buildSeedContext(ai?: TaskAiMetadata): string {
  if (!ai) return ''
  const parts: string[] = []
  if (ai.commonQuestions?.length) {
    parts.push(`Common questions about this task: ${ai.commonQuestions.join('; ')}`)
  }
  if (ai.commonMistakes?.length) {
    parts.push(`Known mistakes to address: ${ai.commonMistakes.join('; ')}`)
  }
  if (ai.tips?.length) {
    parts.push(`Relevant tips: ${ai.tips.join('; ')}`)
  }
  return parts.join('\n')
}
