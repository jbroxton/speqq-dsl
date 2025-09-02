import { Extension, StateField, Range, RangeSet, EditorState } from '@codemirror/state'
import { Decoration, DecorationSet, EditorView } from '@codemirror/view'
import { collectEntities } from '@/lib/intellisense'

type Mention = {
  from: number
  to: number
  kind: 'page' | 'user' | 'tag' | 'verb' | 'device' | 'userType' | 'entity' | 'status' | 'event'
}

const VERBS = [
  'click', 'clicks', 'submit', 'submits', 'navigate', 'navigates', 'select', 'selects', 'enter', 'enters',
  'go', 'goes', 'open', 'opens', 'take', 'takes'
]

const STOP_WORDS = new Set([
  'and', 'or', 'then', 'let', 'them', 'the', 'a', 'an', 'to', 'in', 'on', 'with', 'using', 'for', 'of', 'at', 'by',
  'from', 'into', 'onto', 'about', 'as', 'but', 'so', 'because', 'if', 'when', 'after', 'before', 'while',
  ...VERBS
])

function buildMentions(state: EditorState): Mention[] {
  const text = state.doc.toString()
  const mentions: Mention[] = []

  // Collect known entities from the document
  const entities = collectEntities(text)

  // 1) @-tags
  //    - Highlight only the @Tag keyword as kind 'tag'
  //    - For @Page/@User, also highlight just the entity name segment (not the whole line)
  let m: RegExpExecArray | null
  const genericTag = /@(Problem|Solution|Requirements|UserJourneys)\b/g
  while ((m = genericTag.exec(text)) !== null) {
    const atStart = m.index
    const atEnd = atStart + m[0].length
    mentions.push({ from: atStart, to: atEnd, kind: 'tag' })
  }

  // @Page "Multi Word" or @Page Token
  const pageTagQuoted = /@Page\s+"([^"\n]+)"/g
  while ((m = pageTagQuoted.exec(text)) !== null) {
    const fullStart = m.index
    const tagLen = '@Page'.length
    const quoteStart = fullStart + tagLen + 1 // space
    const name = m[1]
    // Highlight '@Page'
    mentions.push({ from: fullStart, to: fullStart + tagLen, kind: 'tag' })
    // Highlight name inside quotes (exclude quotes)
    mentions.push({ from: quoteStart + 1, to: quoteStart + 1 + name.length, kind: 'page' })
  }
  const pageTagUnquoted = /@Page\s+([^\s.,;:!\?\)\]\"]+)/g
  while ((m = pageTagUnquoted.exec(text)) !== null) {
    const fullStart = m.index
    const tagLen = '@Page'.length
    const name = m[1]
    mentions.push({ from: fullStart, to: fullStart + tagLen, kind: 'tag' })
    const nameStart = fullStart + tagLen + 1
    mentions.push({ from: nameStart, to: nameStart + name.length, kind: 'page' })
  }

  // @User "Multi Word" or @User Token
  const userTag = /@User\s+(?:"([^"\n]+)"|([^\s.,;:!\?\)\]\"]+))/g
  while ((m = userTag.exec(text)) !== null) {
    const fullStart = m.index
    const tagLen = '@User'.length
    mentions.push({ from: fullStart, to: fullStart + tagLen, kind: 'tag' })
    const name = (m[1] ?? m[2] ?? '').trim()
    const nameOffset = m[1] ? 1 : 0 // if quoted, skip opening quote
    const nameStart = fullStart + tagLen + 1 + nameOffset
    if (name) mentions.push({ from: nameStart, to: nameStart + name.length, kind: 'user' })
  }

  // 2) Natural page mentions: known pages appearing as phrases
  entities.pages.forEach(pageName => {
    if (!pageName) return
    const re = new RegExp(`\\b${escapeRegex(pageName)}\\b`, 'gi')
    let pm: RegExpExecArray | null
    while ((pm = re.exec(text)) !== null) {
      mentions.push({ from: pm.index, to: pm.index + pm[0].length, kind: 'page' })
    }
  })

  // 3) Natural user mentions: the word "User" (case-insensitive)
  const userWord = /\bUser\b/gi
  while ((m = userWord.exec(text)) !== null) {
    mentions.push({ from: m.index, to: m.index + m[0].length, kind: 'user' })
  }

  // 4) Verb cues
  const verbRegex = new RegExp(`\\b(${VERBS.map(escapeRegex).join('|')})\\b`, 'gi')
  while ((m = verbRegex.exec(text)) !== null) {
    mentions.push({ from: m.index, to: m.index + m[0].length, kind: 'verb' })
  }

  return mentions
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function computeEntityNameLength(name: string, stopAfterWords: string[]): number {
  // Stop at punctuation or end
  const punctIdx = name.search(/[.,;:!?\)\]]/)
  let end = punctIdx >= 0 ? punctIdx : name.length

  // Tokenize and stop at stop words; always allow 'Page','Screen','View' as part of name
  const tokens = name.split(/\s+/)
  let accLen = 0
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    if (!t) continue
    const lower = t.toLowerCase()
    const allow = ['page', 'screen', 'view']
    if (STOP_WORDS.has(lower) && !allow.includes(lower)) {
      break
    }
    accLen += (i === 0 ? t.length : t.length + 1) // include space
    // If token itself has punctuation, stop here
    if (/[.,;:!?\)\]]$/.test(t)) break
  }
  end = Math.min(end, accLen)

  // If specific terminator words exist (e.g., 'Page', 'Screen', 'View'), include them but stop after them
  for (const w of stopAfterWords) {
    const re = new RegExp(`(^|\b)(.+?\b${escapeRegex(w)}\b)`) // capture up to last 'w'
    const m = name.match(re)
    if (m && m[2]) {
      end = Math.min(end, m[2].length)
    }
  }

  return Math.max(0, end)
}

function decoForKind(kind: Mention['kind']) {
  const common = 'cm-mention'
  const cls = `${common} cm-mention-${kind}`
  return Decoration.mark({ class: cls, attributes: { 'data-mention': kind } })
}

export const mentionHighlightField = StateField.define<DecorationSet>({
  create(state) {
    const ranges: Range<Decoration>[] = []
    for (const m of buildMentions(state)) {
      ranges.push(decoForKind(m.kind).range(m.from, m.to))
    }
    return Decoration.set(ranges, true)
  },
  update(deco, tr) {
    if (!tr.docChanged) return deco.map(tr.changes)
    const ranges: Range<Decoration>[] = []
    for (const m of buildMentions(tr.state)) {
      ranges.push(decoForKind(m.kind).range(m.from, m.to))
    }
    return Decoration.set(ranges, true)
  },
  provide: f => EditorView.decorations.from(f)
})

export function createMentionsExtension(): Extension {
  return [mentionHighlightField]
}

// Test helper: read current mention ranges from state
export function getMentionRanges(state: EditorState): Array<{ from: number; to: number; kind: string }> {
  const set = state.field(mentionHighlightField)
  const out: Array<{ from: number; to: number; kind: string }> = []
  set.between(0, state.doc.length, (from, to, value) => {
    const spec = (value as any).spec || {}
    const kind = (spec.attributes && spec.attributes['data-mention']) || ''
    out.push({ from, to, kind })
  })
  return out
}
