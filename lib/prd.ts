import type { PrototypeSpec } from '@/lib/types'

export function generatePRDMarkdown(spec: PrototypeSpec): string {
  const lines: string[] = []
  lines.push(`# Feature`)
  lines.push(spec.product?.name ? `${spec.product.name}` : 'Untitled Feature')
  if (spec.product?.description) lines.push(`\n${spec.product.description}`)

  lines.push(`\n## User Journeys`)
  lines.push(`- TODO: List key journeys and acceptance criteria (Given/When/Then).`)

  lines.push(`\n## Screens`)
  for (const page of spec.pages || []) {
    lines.push(`- ${page.title} (${page.layout})`)
    for (const c of page.components || []) {
      const label = (c as any).label || (c as any).content || c.type
      lines.push(`  - ${c.type}: ${label}`)
    }
  }

  lines.push(`\n## Non-Functional`)
  lines.push(`- TODO: Performance, security, accessibility`) 

  lines.push(`\n## Phases & Rollout`)
  lines.push(`- TODO: Alpha/Beta/GA, flags, cohorts, %`) 

  lines.push(`\n## Open Questions`)
  lines.push(`- TODO: Capture clarifications raised during generation`)

  return lines.join('\n') + '\n'
}

