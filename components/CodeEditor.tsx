"use client"
import CodeMirror from '@uiw/react-codemirror'
import { yaml } from '@codemirror/lang-yaml'
import { oneDark } from '@codemirror/theme-one-dark'
import { parseSimplePRD } from '@/lib/simple-parser'
import { parseHierarchicalPRD } from '@/lib/hierarchical-parser'
import { 
  autocompletion, 
  CompletionContext, 
  CompletionResult,
  snippetCompletion,
  completeFromList
} from '@codemirror/autocomplete'
import { EditorView } from '@codemirror/view'
import { componentLibrary } from '@/lib/component-library'
import { productRegistry } from '@/lib/product-registry'
import { userRegistry } from '@/lib/user-registry'
import { speqqSnippets, componentSnippets, pageSnippets, actionSnippets } from '@/lib/editor-snippets'
import { createMentionsExtension } from '@/lib/mentions'
import { collectEntities, getMentionSuggestions } from '@/lib/intellisense'

// Custom autocomplete function for Speqq DSL
function speqqAutocomplete(context: CompletionContext): CompletionResult | null {
  const word = context.matchBefore(/\w*/)
  const line = context.state.doc.lineAt(context.pos)
  const lineText = line.text
  const beforeCursor = lineText.slice(0, context.pos - line.from)
  
  // Check for @ trigger - highest priority
  const atMatch = context.matchBefore(/@[\w]*/)
  if (atMatch) {
    const docText = context.state.doc.toString()
    const typed = context.state.sliceDoc(atMatch.from, context.pos)
    const entityOptions = getMentionSuggestions(docText, typed).map(s => ({
      label: s.label,
      type: s.type,
      boost: 9,
      // Default apply: just insert/replace the typed token
      apply: (view: EditorView, completion: any, from: number, to: number) => {
        view.dispatch({ changes: { from, to, insert: completion.label } })
      }
    }))

    return {
      from: atMatch.from,
      options: [
        // First, section/feature snippets from official snippet() helper
        ...speqqSnippets.map(s => ({
          ...s,
          boost: 10
        })),
        // Generic entity helpers (always available)
        snippetCompletion('@Page "${Name}"', { label: '@Page', type: 'snippet', detail: 'Declare page' }),
        snippetCompletion('@User ${Name}', { label: '@User', type: 'snippet', detail: 'Declare user' }),
        // Then dynamic entity mentions
        ...entityOptions
      ],
      validFor: /^@\w*$/
    }
  }

  // Dedicated handling for '@Page ' followed by partial name (with spaces)
  const atPageMatch = beforeCursor.match(/@Page\s+([\w\s-]*)$/)
  if (atPageMatch) {
    const partial = atPageMatch[1] || ''
    const { pages } = collectEntities(context.state.doc.toString())
    const from = context.pos - partial.length
    const known = Array.from(pages)
    const options = [
      // Known pages
      ...known.map(p => ({
        label: p,
        type: 'page',
        boost: 8,
        // Default apply: only replace the partial name segment
        apply: (view: EditorView, completion: any, fromPos: number, toPos: number) => {
          view.dispatch({ changes: { from: fromPos, to: toPos, insert: completion.label } })
        }
      })),
      // Fallback snippet to create a new page name inline
      snippetCompletion('${Name}', { label: 'New Page Name…', type: 'snippet', boost: 6 })
    ]
    return {
      from,
      options,
      validFor: /[\w\s-]*$/
    }
  }
  
  // Check if after "can " for action suggestions
  const canMatch = beforeCursor.match(/can\s+(\w*)$/)
  if (canMatch) {
    const partial = canMatch[1] || ''
    return {
      from: context.pos - partial.length,
      options: actionSnippets.map(a => ({
        label: a.label,
        type: a.type,
        detail: a.detail,
        boost: 5
      })),
      validFor: /^\w*$/
    }
  }
  
  // Check if after "with " for component suggestions
  const withMatch = beforeCursor.match(/(?:with|using)\s+(\w*)$/)
  if (withMatch) {
    const partial = withMatch[1] || ''
    return {
      from: context.pos - partial.length,
      options: [
        ...componentSnippets.map(c => ({
          label: c.label,
          type: c.type,
          detail: c.detail,
          boost: 5
        })),
        ...componentLibrary.getAllComponents().map(c => ({
          label: c,
          type: 'class',
          detail: 'custom component',
          boost: 3
        }))
      ],
      validFor: /^\w*$/
    }
  }
  
  // Check if after "on " for page suggestions
  const onMatch = beforeCursor.match(/(?:on|in)\s+(\w*)$/)
  if (onMatch) {
    const partial = onMatch[1] || ''
    return {
      from: context.pos - partial.length,
      options: [
        ...pageSnippets.map(p => ({
          label: p.label,
          type: p.type,
          detail: p.detail,
          boost: 5
        })),
        ...componentLibrary.getAllPages().map(p => ({
          label: p,
          type: 'constant',
          detail: 'custom page',
          boost: 3
        }))
      ],
      validFor: /^\w*$/
    }
  }

  // Contextual: "User navigates to " → suggest known pages
  if (/user\s+navigates\s+to\s*$/i.test(beforeCursor)) {
    const { pages } = collectEntities(context.state.doc.toString())
    const options = Array.from(pages).map(p => ({
      label: p,
      type: 'page',
      detail: 'known page',
      boost: 6
    }))
    return {
      from: context.pos,
      options
    }
  }
  
  // Check for Product references
  if (beforeCursor.match(/Product:\s*$/)) {
    const products = productRegistry.getAll()
    return {
      from: context.pos,
      options: products.map(p => ({
        label: p.name,
        type: 'class',
        detail: `${p.domain} product`,
        boost: 2
      }))
    }
  }
  
  // Check for User references
  if (beforeCursor.match(/User:\s*$/)) {
    const users = userRegistry.getAll()
    return {
      from: context.pos,
      options: users.map(u => ({
        label: u.name,
        type: 'class',
        detail: 'user type',
        boost: 2
      }))
    }
  }
  
  // Check for key completions at line start
  if (beforeCursor.match(/^\s*$/) && word) {
    const topLevelKeys = [
      { label: 'Product:', type: 'keyword', detail: 'Define or reference a product' },
      { label: 'Feature:', type: 'keyword', detail: 'Define a feature' },
      { label: 'User:', type: 'keyword', detail: 'Define or reference a user' },
      { label: 'Domain:', type: 'keyword', detail: 'Domain area' },
      { label: 'About:', type: 'keyword', detail: 'Feature overview' },
      { label: 'Problem:', type: 'keyword', detail: 'Problem statement' },
      { label: 'Solution:', type: 'keyword', detail: 'Solution description' },
      { label: 'Requirements:', type: 'keyword', detail: 'Feature requirements' },
      { label: 'User Journeys:', type: 'keyword', detail: 'User workflows' },
      { label: 'Definitions:', type: 'keyword', detail: 'Key terms' }
    ]
    
    return {
      from: word.from,
      options: topLevelKeys,
      validFor: /^\w*$/
    }
  }
  
  return null
}

export default function CodeEditor({ 
  value, 
  onChange,
  onParse 
}: {
  value: string
  onChange: (value: string) => void
  onParse: (spec: any, error?: string) => void
}) {
  
  const handleChange = (val: string) => {
    onChange(val)
    
    // Try to parse with the simple parser
    try {
      // If it looks like Screens DSL, parse hierarchically to a full spec
      if (/\n\s*Screens:\s*\n/i.test(val)) {
        const spec = parseHierarchicalPRD(val)
        onParse(spec, undefined)
      } else {
        const parsed = parseSimplePRD(val)
        onParse(parsed, undefined)
      }
    } catch (e: any) {
      onParse(null, e.message)
    }
  }

  return (
    <CodeMirror
      value={value}
      height="100%"
      theme={oneDark}
      extensions={[
        yaml(),
        // Mentions highlighting (official decorations)
        createMentionsExtension(),
        autocompletion({
          override: [speqqAutocomplete],
          activateOnTyping: true,
          defaultKeymap: true,
          closeOnBlur: false,
          maxRenderedOptions: 20,
          optionClass: (completion) => {
            return `completion-${completion.type || 'default'}`
          }
        }),
        // Inline cleanup: remove '@Page ' prefix for inline mentions to keep prose clean
        EditorView.updateListener.of((update) => {
          if (!update.docChanged) return
          try {
            const doc = update.state.doc.toString()
            // Only transform inline occurrences (with non-empty text before @ on the same line)
            const changes: { from: number; to: number; insert: string }[] = []
            const lines = doc.split(/\n/)
            let pos = 0
            for (let i = 0; i < lines.length; i++) {
              const line = lines[i]
              let idx = 0
              while ((idx = line.indexOf('@Page ', idx)) !== -1) {
                const before = line.slice(0, idx)
                // inline if there's any non-space before on this line
                if (/\S/.test(before)) {
                  const from = pos + idx
                  const to = from + 6 // length of '@Page '
                  changes.push({ from, to, insert: '' })
                }
                idx += 6
              }
              pos += line.length + 1
            }
            if (changes.length > 0) {
              update.view.dispatch({ changes })
            }
          } catch {}
        }),
        EditorView.theme({
          '.cm-mention': {
            backgroundColor: 'rgba(56, 189, 248, 0.15)',
            borderBottom: '1px dashed rgba(56, 189, 248, 0.6)'
          },
          '.cm-mention-page': { color: '#60a5fa' },
          '.cm-mention-user': { color: '#34d399' },
          '.cm-mention-verb': { color: '#f59e0b' },
          '.cm-mention-tag': { color: '#a78bfa' },
          '.cm-tooltip.cm-tooltip-autocomplete': {
            backgroundColor: '#1e1e1e !important',
            border: '1px solid #404040 !important',
            borderRadius: '4px !important',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.5) !important'
          },
          '.cm-tooltip.cm-tooltip-autocomplete > ul': {
            fontFamily: 'Consolas, Monaco, monospace !important',
            fontSize: '13px !important',
            maxHeight: '300px !important'
          },
          '.cm-tooltip.cm-tooltip-autocomplete > ul > li': {
            padding: '4px 8px !important',
            minHeight: '24px !important'
          },
          '.cm-tooltip.cm-tooltip-autocomplete > ul > li[aria-selected]': {
            backgroundColor: '#094771 !important',
            color: '#ffffff !important'
          },
          '.cm-completionLabel': {
            marginRight: '8px !important'
          },
          '.cm-completionDetail': {
            marginLeft: 'auto !important',
            fontSize: '11px !important',
            opacity: '0.7 !important'
          },
          '.cm-completionIcon': {
            marginRight: '6px !important',
            fontSize: '14px !important',
            width: '16px !important',
            display: 'inline-block !important',
            textAlign: 'center !important'
          },
          '.cm-completionIcon-snippet::before': { content: '""' },
          '.cm-completionIcon-class::before': { content: '"📦"' },
          '.cm-completionIcon-keyword::before': { content: '"🔑"' },
          '.cm-completionIcon-property::before': { content: '"🔧"' },
          '.cm-completionIcon-constant::before': { content: '"📄"' },
          '.cm-completionIcon-page::before': { content: '"📑"' },
          '.cm-completionIcon-component::before': { content: '"🧩"' },
          '.cm-completionIcon-action::before': { content: '"⚡"' }
        })
      ]}
      onChange={handleChange}
      basicSetup={{
        completionKeymap: true
      }}
    />
  )
}
