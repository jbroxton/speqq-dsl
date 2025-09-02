// Minimal, pure helpers to support @-tag entities and suggestions.
// Intentionally lightweight to pair with CodeMirror's autocomplete UI.

export type Entities = {
  users: Set<string>
  pages: Set<string>
}

export type Suggestion = {
  label: string
  type: 'page' | 'user' | 'section'
}

const SECTION_TAGS = ['@Problem', '@Solution', '@Requirements', '@UserJourneys']

// Extract entities from the current doc using simple patterns
export function collectEntities(doc: string): Entities {
  const users: Set<string> = new Set()
  const pages: Set<string> = new Set()

  const lines = doc.split(/\r?\n/)

  // 1) @User and @Page declarations
  for (const line of lines) {
    const userTag = line.match(/^\s*@User\s+(?:"(.+?)"|([^\s]+))\s*$/)
    if (userTag) {
      const name = (userTag[1] ?? userTag[2] ?? '').trim()
      if (name) users.add(name)
    }
    const pageTag = line.match(/^\s*@Page\s+(?:"(.+?)"|([^\s]+))\s*$/)
    if (pageTag) {
      const name = (pageTag[1] ?? pageTag[2] ?? '').trim()
      if (name) pages.add(name)
    }
  }

  // 2) YAML-like Screens: block
  let inScreens = false
  for (const raw of lines) {
    const line = raw
    if (/^\s*Screens:\s*$/.test(line)) {
      inScreens = true
      continue
    }
    if (inScreens) {
      // next top-level key ends the block
      if (/^\S[\w\s-]*:\s*$/.test(line)) {
        inScreens = false
        continue
      }
      const m = line.match(/^\s{2,}(.+?):\s*(\[.*\])?\s*$/)
      if (m) {
        const name = m[1].trim()
        if (name) pages.add(name)
      }
    }
  }

  // 3) Natural page mentions from prose (e.g., "to Login Page", "to Login")
  findNaturalPages(doc).forEach(p => pages.add(p))

  return { users, pages }
}

// Heuristic extraction of natural page mentions from prose
function findNaturalPages(text: string): string[] {
  const results: Set<string> = new Set()
  // Common lead-ins where page names follow
  const leadin = [
    'to', 'into', 'on', 'in',
    'go to', 'goes to', 'navigate to', 'navigates to',
    'take to', 'takes to', 'take them to', 'takes them to', 'take user to', 'takes user to',
    'open', 'opens'
  ]
  // Match either a quoted name or a single CamelCase-ish token
  const leadinRe = new RegExp(`(?:${leadin.map(s => escapeRegExp(s)).join('|')})\\s+(?:\"([^\"]+)\"|([A-Z][\\w]*))`, 'gi')
  let m: RegExpExecArray | null
  while ((m = leadinRe.exec(text)) !== null) {
    const quoted = m[1]
    const token = m[2]
    const name = ((quoted ?? token) || '').trim()
    if (!name) continue
    // If matched as an unquoted single token, require leading capital to avoid words like 'the'
    if (!quoted && token) {
      if (!/^[A-Z]/.test(token)) continue
    }
    results.add(name)
  }
  return Array.from(results)
}

// Process a single @-tag entry and optionally scaffold the doc.
// Returns updated doc (non-destructive if already present).
export function processAtTag(doc: string, atLine: string): { doc: string } {
  const trimmed = atLine.trim()
  // @User Name
  const userMatch = trimmed.match(/^@User\s+(.+?)\s*$/)
  if (userMatch) {
    const name = userMatch[1].trim()
    // For now, we only register the user (declaration line is enough)
    // Ensure the declaration exists in the doc; append if not present
    if (!new RegExp(`^\\s*@User\\s+${escapeRegExp(name)}\\s*$`, 'm').test(doc)) {
      doc = (doc ? doc + '\n' : '') + `@User ${name}`
    }
    return { doc }
  }

  // @Page PageName
  const pageMatch = trimmed.match(/^@Page\s+(.+?)\s*$/)
  if (pageMatch) {
    const pageName = pageMatch[1].trim()
    // Ensure @Page declaration exists; do not scaffold Screens here
    if (!new RegExp(`^\\s*@Page\\s+${escapeRegExp(pageName)}\\s*$`, 'm').test(doc)) {
      doc = (doc ? doc + '\n' : '') + `@Page ${pageName}`
    }
    return { doc }
  }

  // Section tags just surface in suggestions; do nothing to text
  return { doc }
}

export function getMentionSuggestions(doc: string, prefix: string): Suggestion[] {
  const { users, pages } = collectEntities(doc)
  const norm = prefix.trim()
  const afterAt = norm.replace(/^@/, '')
  const results: Suggestion[] = []

  // Include section tags when they match either full norm or the token after '@'
  for (const tag of SECTION_TAGS) {
    if (
      tag.toLowerCase().startsWith(norm.toLowerCase()) ||
      tag.replace(/^@/, '').toLowerCase().startsWith(afterAt.toLowerCase())
    ) {
      results.push({ label: tag, type: 'section' })
    }
  }

  // Users: match either the full label start or the name after '@'
  users.forEach(u => {
    const label = `@User ${u}`
    if (
      label.toLowerCase().startsWith(norm.toLowerCase()) ||
      u.toLowerCase().startsWith(afterAt.toLowerCase())
    ) {
      results.push({ label, type: 'user' })
    }
  })
  // Pages
  pages.forEach(p => {
    const label = `@Page ${p}`
    if (
      label.toLowerCase().startsWith(norm.toLowerCase()) ||
      p.toLowerCase().startsWith(afterAt.toLowerCase())
    ) {
      results.push({ label, type: 'page' })
    }
  })

  return results
}

export function getContextualCompletions(doc: string, beforeText: string): Suggestion[] {
  // When typing "User navigates to ", suggest known pages
  if (/user\s+navigates\s+to\s*$/i.test(beforeText)) {
    const { pages } = collectEntities(doc)
    return Array.from(pages).map(p => ({ label: p, type: 'page' as const }))
  }
  return []
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
