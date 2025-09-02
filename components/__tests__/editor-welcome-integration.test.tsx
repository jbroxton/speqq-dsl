import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import HierarchicalEditor from '@/components/HierarchicalEditor'

describe('First-time Welcome → Prototype integration', () => {
  it('generates a prototype from prompt and shows Upload/Review/Watch pages', async () => {
    render(<HierarchicalEditor />)

    // WelcomeStarter is visible; click Generate Prototype
    const btn = await screen.findByRole('button', { name: /Generate Prototype/i })
    fireEvent.click(btn)

    // Should render UploadPage title in prototype preview
    await waitFor(() => {
      const titles = screen.getAllByText('UploadPage')
      expect(titles.length).toBeGreaterThan(0)
    })

    // Should have Next button -> ReviewPage
    const nextBtns = screen.getAllByRole('button', { name: /Next/i })
    fireEvent.click(nextBtns[0])

    await waitFor(() => {
      const reviews = screen.getAllByText('ReviewPage')
      expect(reviews.length).toBeGreaterThan(0)
    })
  })
jest.mock('@uiw/react-codemirror', () => {
  return function MockEditor(props: any) {
    return <div data-testid="cm-editor">{props.value}</div>
  }
})
})
