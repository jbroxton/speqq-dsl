import { describe, it, expect } from '@jest/globals'
import { applyOpsToYaml } from '@/lib/dsl-writer'
import { type Op } from '@/lib/ops'

const yamlScreens = `
Feature: Upload Flow
Screens:
  UploadPage:
    - Text: Upload your video
    - Field: Title (required)
    - Field: Description (optional)
    - Button: Next -> ReviewPage
  ReviewPage:
    - Dropdown: Visibility [Public, Private]
    - Button: Publish -> WatchPage
  WatchPage:
    - Text: Video Player (placeholder)
`

const specForIds: any = {
  version: 1,
  product: { id: 'upload', name: 'Upload' },
  pages: [
    {
      id: 'reviewpage',
      title: 'ReviewPage',
      layout: 'single',
      components: [
        { id: 'visibility', type: 'dropdown', label: 'Visibility', options: ['Public', 'Private'], default: 'Public' },
        { id: 'publish', type: 'button', label: 'Publish', action: 'nav:watchpage', navigateTo: 'WatchPage' }
      ]
    }
  ]
}

describe('DSL writer (applyOpsToYaml)', () => {
  it('renames a button label in YAML', () => {
    const ops: Op[] = [ { op: 'renameLabel', componentId: 'publish', value: 'Post' } ]
    const { yaml, errors } = applyOpsToYaml(yamlScreens, specForIds, ops)
    expect(errors).toEqual([])
    expect(yaml).toMatch(/Button:\s*Post\s*->\s*WatchPage/)
  })

  it('adds dropdown option and sets default by reordering', () => {
    const ops: Op[] = [
      { op: 'addOption', componentId: 'visibility', value: 'Unlisted' },
      { op: 'setDefault', componentId: 'visibility', value: 'Private' }
    ]
    const { yaml, errors } = applyOpsToYaml(yamlScreens, specForIds, ops)
    expect(errors).toEqual([])
    // Should include Unlisted and start with Private
    expect(yaml).toMatch(/Dropdown:\s*Visibility\s*\[\s*Private\s*,\s*[^\]]*Unlisted[^\]]*\]/)
  })
})

