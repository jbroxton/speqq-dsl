import { mapPromptToOps, type Op } from '@/lib/ops'

export type ChatToOpsResponse = {
  valid: boolean
  errors: string[]
  questions?: string[]
  source: 'ollama' | 'fallback'
  ops: Op[]
}

// Simple ambiguity detection: if prompt mentions a label that matches multiple components,
// we ask a clarifying question instead of returning unsafe ops.
function detectAmbiguity(prompt: string, spec: any): string[] {
  const lower = prompt.toLowerCase()
  const labels: string[] = []
  spec.pages?.forEach((p: any) => {
    p.components?.forEach((c: any) => {
      if (typeof c.label === 'string') labels.push(c.label.toLowerCase())
    })
  })
  // Heuristic: if prompt contains a word that exactly matches more than one label prefix
  const words = lower.split(/[^a-z0-9]+/).filter(Boolean)
  const ambiguous: string[] = []
  words.forEach((w) => {
    const matches = labels.filter(l => l === w || l.startsWith(w + ' '))
    if (matches.length > 1 && !ambiguous.includes(w)) ambiguous.push(w)
  })
  return ambiguous
}

export async function proposeOps(prompt: string, spec: any): Promise<ChatToOpsResponse> {
  // Fallback deterministic mapping for tests / offline
  const ambiguous = detectAmbiguity(prompt, spec)
  if (ambiguous.length > 0) {
    return {
      valid: false,
      errors: [],
      questions: [
        `Your request seems ambiguous for: ${ambiguous.join(', ')}. Which specific control do you mean?`,
      ],
      source: 'fallback',
      ops: []
    }
  }

  const ops = mapPromptToOps(prompt, spec)
  if (!ops.length) {
    return {
      valid: false,
      errors: ['No applicable operations could be inferred from the request.'],
      source: 'fallback',
      ops: []
    }
  }

  return {
    valid: true,
    errors: [],
    source: 'fallback',
    ops
  }
}

