import { EditorState } from '@codemirror/state'
import { getMentionRanges, createMentionsExtension } from '@/lib/mentions'

describe('Mention decorations (no DOM)', () => {
  test('highlights @Page mention and natural page mention', () => {
    const doc = [
      '@Page "Login Page"',
      'After the user clicks submit, take them to the "Login Page".'
    ].join('\n')

    const state = EditorState.create({
      doc,
      extensions: [createMentionsExtension()]
    })

    const ranges = getMentionRanges(state)
    // @Page line should highlight a page mention within the first line
    const firstLineEnd = doc.indexOf('\n')
    const hasTopPageName = ranges.some(r => r.kind === 'page' && r.from < firstLineEnd && r.to <= firstLineEnd)
    // Natural mention in second line should also be highlighted
    const naturalIndex = doc.indexOf('Login Page', doc.indexOf('\n') + 1)
    const hasNaturalPage = ranges.some(r => r.kind === 'page' && r.from <= naturalIndex && r.to >= naturalIndex + 'Login Page'.length)

    expect(hasTopPageName).toBe(true)
    expect(hasNaturalPage).toBe(true)
  })
})
