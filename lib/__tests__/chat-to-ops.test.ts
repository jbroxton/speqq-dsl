import { describe, it, expect } from '@jest/globals'
import { applyOps } from '@/lib/ops'
import { proposeOps } from '@/lib/chat_to_ops'

// NOTE: TDD — this suite is skipped until implementation of proposeOps API/helper.
// After approval, we will unskip and implement lib/chat_to_ops.ts and /api/chat-to-ops.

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

describe('Chat→Ops API acceptance', () => {
  it('Rename and set default', async () => {
    const res = await proposeOps('Rename Publish to Post and default visibility to Private', baseSpec)
    expect(res.valid).toBe(true)
    expect(res.errors).toEqual([])
    expect(res.ops).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ op: 'renameLabel', componentId: 'publish_button', value: 'Post' }),
        expect.objectContaining({ op: 'setDefault', componentId: 'visibility_dropdown', value: 'Private' })
      ])
    )

    const { spec } = applyOps(baseSpec, res.ops as any)
    const page = spec.pages[0]
    const btn = page.components.find((c: any) => c.id === 'publish_button')
    const dd = page.components.find((c: any) => c.id === 'visibility_dropdown')
    expect(btn.label).toBe('Post')
    expect(dd.default).toBe('Private')
    expect(dd.options).toContain('Private')
  })

  it('Add dropdown option', async () => {
    const res = await proposeOps('Add Unlisted to visibility', baseSpec)
    expect(res.valid).toBe(true)
    expect(res.ops).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ op: 'addOption', componentId: 'visibility_dropdown', value: 'Unlisted' })
      ])
    )
  })

  it('Ambiguity yields questions', async () => {
    const spec = {
      ...baseSpec,
      pages: [
        {
          ...baseSpec.pages[0],
          components: [
            { id: 'confirm_button', type: 'button', label: 'Confirm', action: 'submit' },
            { id: 'confirm_payment_button', type: 'button', label: 'Confirm Payment', action: 'submit' }
          ]
        }
      ]
    }
    const res = await proposeOps('Rename confirm to Continue', spec)
    expect(res.valid).toBe(false)
    expect(res.questions && res.questions.length).toBeGreaterThan(0)
  })
})
