import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import WelcomeStarter from '@/components/WelcomeStarter'

describe('WelcomeStarter', () => {
  it('generates YAML and calls onCreate with expected scaffold', () => {
    const onCreate = jest.fn()
    render(<WelcomeStarter onCreate={onCreate} />)

    const btn = screen.getByRole('button', { name: /Generate Prototype/i })
    fireEvent.click(btn)

    expect(onCreate).toHaveBeenCalled()
    const yaml = onCreate.mock.calls[0][0] as string
    expect(yaml).toMatch(/Feature:/)
    expect(yaml).toMatch(/Screens:/)
    expect(yaml).toMatch(/UploadPage:/)
    expect(yaml).toMatch(/ReviewPage:/)
    expect(yaml).toMatch(/WatchPage:/)
  })
})

