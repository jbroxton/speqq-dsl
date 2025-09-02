import { type Op, applyOps } from '@/lib/ops'
import { parseHierarchicalPRD } from '@/lib/hierarchical-parser'

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function replaceButtonLabel(yaml: string, oldLabel: string, newLabel: string): string {
  const re = new RegExp(`(Button:\s*)${escapeRegex(oldLabel)}(\s*(->\s*[^\n]+)?)`, 'i')
  return yaml.replace(re, (_m, p1, _p2, p3) => `${p1}${newLabel}${p3 || ''}`)
}

function updateDropdown(yaml: string, label: string, transform: (options: string[]) => string[]): string {
  const lines = yaml.split(/\r?\n/)
  const pattern = new RegExp(`(Dropdown:\s*${escapeRegex(label)}\s*\[)([^\]]*)(\])`, 'i')
  const nextLines = lines.map(line => {
    const m = line.match(pattern)
    if (!m) return line
    const list = m[2]
    const options = list.split(',').map(s => s.trim()).filter(Boolean)
    const next = transform(options)
    return line.replace(list, next.join(', '))
  })
  return nextLines.join('\n')
}

function findLabelById(spec: any, componentId: string): string | null {
  for (const p of spec.pages || []) {
    for (const c of p.components || []) {
      if (c.id === componentId && typeof c.label === 'string') return c.label
    }
  }
  return null
}

export function specToScreensYaml(spec: any): string {
  const lines: string[] = []
  lines.push(`Feature: ${spec.product?.name || 'Feature'}`)
  if (spec.product?.description) lines.push(`Description: ${spec.product.description}`)
  lines.push(`\nScreens:`)
  for (const page of spec.pages || []) {
    lines.push(`  ${page.title}:`)
    for (const c of page.components || []) {
      switch (c.type) {
        case 'display':
          if ((c as any).content) lines.push(`    - Text: ${(c as any).content}`)
          break
        case 'textInput':
          lines.push(`    - Field: ${(c as any).label}${(c as any).required ? ' (required)' : ''}`)
          break
        case 'dropdown': {
          const opts = (c as any).options || []
          const def = (c as any).default
          const ordered = def ? [def, ...opts.filter((o: string) => o !== def)] : opts
          lines.push(`    - Dropdown: ${(c as any).label} [${ordered.join(', ')}]`)
          break
        }
        case 'toggle':
          lines.push(`    - Toggle: ${(c as any).label} (${(c as any).default ? 'on' : 'off'})`)
          break
        case 'button': {
          const label = (c as any).label
          const target = (c as any).navigateTo
          if (target) {
            // Convert target id back to TitleCase page name if possible
            const page = (spec.pages || []).find((p: any) => p.id === target) || (spec.pages || []).find((p: any) => p.title.toLowerCase().replace(/\s+/g,'_')+'_page' === target)
            const targetName = page ? page.title : target.replace(/_/g, ' ')
            lines.push(`    - Button: ${label} -> ${targetName}`)
          } else {
            lines.push(`    - Button: ${label}`)
          }
          break
        }
      }
    }
  }
  return lines.join('\n') + '\n'
}

export function applyOpsToYaml(yaml: string, spec: any, ops: Op[]): { yaml: string; errors: string[] } {
  const errors: string[] = []
  if (!/\n\s*Screens:\s*\n/i.test(yaml)) {
    return { yaml, errors: ['Write-back currently supports Screens DSL only'] }
  }
  let specFromYaml: any
  try {
    specFromYaml = parseHierarchicalPRD(yaml)
  } catch (e: any) {
    return { yaml, errors: ['Failed to parse YAML for write-back: ' + (e.message || e.toString())] }
  }
  const { spec: updated } = applyOps(specFromYaml, ops)
  const outYaml = specToScreensYaml(updated)
  return { yaml: outYaml, errors }
}
