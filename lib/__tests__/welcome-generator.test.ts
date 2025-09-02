import { describe, it, expect } from '@jest/globals'
import { generateSpeqqFromPrompt } from '@/lib/start-generator'
import { parseHierarchicalPRD } from '@/lib/hierarchical-parser'
import { generatePRDMarkdown } from '@/lib/prd'

describe('Welcome Prompt → Prototype + PRD', () => {
  it('generates upload flow from a simple prompt', () => {
    const prompt = 'A video upload flow with Upload, Review (visibility: Public/Private), and Watch pages'
    const yaml = generateSpeqqFromPrompt(prompt)

    // YAML scaffolding checks
    expect(yaml).toMatch(/Feature:/)
    expect(yaml).toMatch(/Screens:/)
    expect(yaml).toMatch(/UploadPage:/)
    expect(yaml).toMatch(/ReviewPage:/)
    expect(yaml).toMatch(/WatchPage:/)
    expect(yaml).toMatch(/Dropdown:\s*Visibility\s*\[\s*Public\s*,\s*Private\s*\]/)
    expect(yaml).toMatch(/Button:\s*Publish\s*->\s*WatchPage/)

    // Parse into spec
    const spec = parseHierarchicalPRD(yaml)
    expect(spec.pages.length).toBeGreaterThanOrEqual(3)

    // PRD.md scaffolding checks
    const md = generatePRDMarkdown(spec)
    expect(md).toMatch(/^# Feature/m)
    expect(md).toMatch(/^## User Journeys/m)
    expect(md).toMatch(/^## Screens/m)
    expect(md).toMatch(/^## Non-Functional/m)
    expect(md).toMatch(/^## Phases & Rollout/m)
    expect(md).toMatch(/^## Open Questions/m)
  })
})

