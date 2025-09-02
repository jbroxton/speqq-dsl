import React from 'react'
import { describe, it, expect } from '@jest/globals'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import PrototypeRenderer from '@/components/PrototypeRenderer'
import { parseHierarchicalPRD } from '@/lib/hierarchical-parser'
import { parseSimplePRD } from '@/lib/simple-parser'
import { buildPrototypeFromFeature } from '@/lib/prototype-builder'
import { applyOps, type Op } from '@/lib/ops'

// NOTE: These tests are skipped until you approve the CUJs; they define acceptance expectations.

const screensYaml = `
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

const journeysYaml = `
Feature: Upload Flow
User Journeys:
  - Name: Creator uploads
    Steps:
      - User opens UploadPage
      - User enters title
      - User clicks Next
      - System shows ReviewPage
      - User selects visibility
      - User clicks Publish
      - System shows WatchPage
`

describe.skip('PRD ↔ Prototype Linking (Acceptance)', () => {
  it('Create PRD and prototype (Screens DSL)', () => {
    const spec = parseHierarchicalPRD(screensYaml)
    render(<PrototypeRenderer spec={spec} />)
    expect(screen.getByText('UploadPage')).toBeInTheDocument()
    expect(screen.getByText(/Upload your video/i)).toBeInTheDocument()
  })

  it('Create PRD and prototype (Simple PRD Journeys)', () => {
    const parsed = parseSimplePRD(journeysYaml)
    const spec: any = buildPrototypeFromFeature(parsed)
    render(<PrototypeRenderer spec={spec} />)
    expect(screen.getByText('UploadPage')).toBeInTheDocument()
  })

  it('PRD → Prototype: label change reflected', () => {
    const modified = screensYaml.replace('Button: Publish', 'Button: Post')
    const spec = parseHierarchicalPRD(modified)
    render(<PrototypeRenderer spec={spec} />)
    expect(screen.getByText('Post')).toBeInTheDocument()
  })

  it('Prototype → PRD: ops preview applies expected changes', () => {
    const spec = parseHierarchicalPRD(screensYaml)
    const ops: Op[] = [
      { op: 'renameLabel', componentId: 'publish_button', value: 'Post' },
      { op: 'addOption', componentId: 'visibility_dropdown', value: 'Unlisted' },
      { op: 'setDefault', componentId: 'visibility_dropdown', value: 'Private' }
    ]
    const { spec: preview, errors } = applyOps(spec, ops)
    expect(errors).toEqual([])
    const review = preview.pages.find((p: any) => p.title === 'ReviewPage')
    const btn = review.components.find((c: any) => c.type === 'button')
    const dd = review.components.find((c: any) => c.type === 'dropdown')
    expect(btn.label).toBe('Post')
    expect(dd.options).toEqual(expect.arrayContaining(['Unlisted', 'Private']))
    expect(dd.default).toBe('Private')
  })
})

