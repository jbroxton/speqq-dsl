import { collectEntities, processAtTag, getMentionSuggestions, getContextualCompletions } from '@/lib/intellisense'

describe('PRD Intellisense + Entities (@tags, suggestions, scaffolds)', () => {
  test('Create a page via @tag registers entity without scaffolding', () => {
    let doc = ''
    const res = processAtTag(doc, '@Page "Login Page"')
    doc = res.doc

    const entities = collectEntities(doc)
    expect(Array.from(entities.pages)).toContain('Login Page')

    // No automatic Screens scaffold
    expect(doc).not.toContain('Screens:')
  })

  test('@mentions completion suggests declared users and pages', () => {
    const doc = [
      '@User Manager',
      '@Page UploadPage'
    ].join('\n')

    let suggestions = getMentionSuggestions(doc, '@Ma')
    expect(suggestions.some(s => s.label === '@User Manager')).toBe(true)

    suggestions = getMentionSuggestions(doc, '@Up')
    expect(suggestions.some(s => s.label === '@Page UploadPage')).toBe(true)
  })

  test('Contextual page completion after "User navigates to " uses known pages (from @Page and Screens)', () => {
    const doc = [
      '@Page "Login Page"',
      'Screens:',
      '  ReviewPage: []',
      ''
    ].join('\n')

    const line = 'User navigates to '
    const suggestions = getContextualCompletions(doc, line)
    const labels = suggestions.map(s => s.label)
    expect(labels).toEqual(expect.arrayContaining(['Login Page', 'ReviewPage']))
  })
})
