import { describe, it, expect } from '@jest/globals'
import { applyOps, mapPromptToOps, type Op } from '@/lib/ops'

// Minimal PrototypeSpec shape compatible with PrototypeRenderer
const baseSpec: any = {
  version: 1,
  product: { id: 'creator_upload', name: 'Creator Upload' },
  pages: [
    {
      id: 'review_page',
      title: 'ReviewPage',
      layout: 'single',
      components: [
        { id: 'publish_button', type: 'button', label: 'Publish', action: 'submit' },
        { id: 'visibility_dropdown', type: 'dropdown', label: 'Visibility', options: ['Public', 'Private'], default: 'Public' }
      ]
    }
  ]
}

describe('Ops engine', () => {
  it('applies renameLabel and setDefault correctly', () => {
    const ops: Op[] = [
      { op: 'renameLabel', componentId: 'publish_button', value: 'Post' },
      { op: 'setDefault', componentId: 'visibility_dropdown', value: 'Private' }
    ]

    const { spec, errors } = applyOps(baseSpec, ops)
    expect(errors).toEqual([])

    const page = spec.pages[0]
    const btn = page.components.find((c: any) => c.id === 'publish_button')
    const dd = page.components.find((c: any) => c.id === 'visibility_dropdown')
    expect(btn.label).toBe('Post')
    expect(dd.default).toBe('Private')
    expect(dd.options).toContain('Private')
  })

  it('maps prompt to deterministic ops', () => {
    const prompt = 'Rename Publish to Post and default visibility to Private'
    const ops = mapPromptToOps(prompt, baseSpec)

    // Expect two ops with correct targets
    expect(ops).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ op: 'renameLabel', componentId: 'publish_button', value: 'Post' }),
        expect.objectContaining({ op: 'setDefault', componentId: 'visibility_dropdown', value: 'Private' })
      ])
    )
  })

  it('supports setLayout on a page', () => {
    const ops: Op[] = [
      { op: 'setLayout', pageId: 'review_page', value: 'two-column' }
    ]
    const { spec, errors } = applyOps(baseSpec, ops)
    expect(errors).toEqual([])
    expect(spec.pages[0].layout).toBe('two-column')
  })
})

