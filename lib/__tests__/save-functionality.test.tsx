/**
 * Specific tests for Save button functionality
 * Ensures Save buttons work correctly in all contexts
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import PrototypeRenderer from '@/components/PrototypeRenderer'
import { parseSimplePRD } from '@/lib/simple-parser'
import { buildPrototypeFromFeature } from '@/lib/prototype-builder'

describe('Save Button Functionality Tests', () => {
  describe('Expense Tracker Save Button', () => {
    it('should navigate from AddExpensePage to ExpensePage when Save is clicked', async () => {
      const prdContent = `
Product: ExpenseTracker
Domain: finance
Version: 1.0

Feature: ExpenseManagement
About: Help employees track expenses

User Journeys:
  - Name: Submit Expense
    User: Employee
    Goal: Submit expense
    Steps:
      - User navigates to ExpensePage
      - User clicks Add Expense button
      - User navigates to AddExpensePage
      - User enters amount
      - User enters description
      - User clicks Save
      - System redirects to ExpensePage
`
      const parsed = parseSimplePRD(prdContent)
      const spec = buildPrototypeFromFeature(parsed)
      
      const { container } = render(<PrototypeRenderer spec={spec} />)
      
      // Start on ExpensePage
      expect(container.querySelector('h2')).toHaveTextContent('ExpensePage')
      
      // Click Add Expense to navigate to AddExpensePage
      const addButton = screen.getByRole('button', { name: /Add Expense/i })
      fireEvent.click(addButton)
      
      await waitFor(() => {
        expect(container.querySelector('h2')).toHaveTextContent('AddExpensePage')
      })
      
      // Find and click Save button
      const saveButton = screen.getByRole('button', { name: /Save/i })
      expect(saveButton).toBeInTheDocument()
      
      // Click Save
      fireEvent.click(saveButton)
      
      // Should navigate back to ExpensePage
      await waitFor(() => {
        expect(container.querySelector('h2')).toHaveTextContent('ExpensePage')
      })
    })

    it('should create Save button with proper navigation from user journey context', () => {
      const prdContent = `
Product: TaskManager
Feature: TaskCreation
About: Create and manage tasks

User Journeys:
  - Name: Create Task
    User: User
    Goal: Create a new task
    Steps:
      - User navigates to TaskList
      - User clicks New Task button
      - User navigates to CreateTaskPage
      - User enters task title
      - User enters task description
      - User selects priority
      - User clicks Save
      - System redirects to TaskList
      - User sees new task in list
`
      const parsed = parseSimplePRD(prdContent)
      const spec = buildPrototypeFromFeature(parsed)
      
      // Find the CreateTaskPage
      const createTaskPage = spec.pages.find(p => p.id === 'createtask_page')
      expect(createTaskPage).toBeDefined()
      
      // Find Save button
      const saveButton = createTaskPage?.components.find(c => 
        c.type === 'button' && c.label === 'Save'
      )
      
      expect(saveButton).toBeDefined()
      expect(saveButton?.action).toBe('save')
      expect(saveButton?.navigateTo).toBe('tasklist')
    })
  })

  describe('Multiple Save Buttons in Journey', () => {
    it('should handle multiple save actions in different contexts', async () => {
      const prdContent = `
Product: FormBuilder
Feature: MultiStepForm
About: Multi-step form creation

User Journeys:
  - Name: Create Multi-Step Form
    User: FormDesigner
    Goal: Create a multi-step form
    Steps:
      - User navigates to FormBuilder
      - User clicks Add Step button
      - User navigates to StepEditor
      - User enters step name
      - User clicks Save Step
      - System redirects to FormBuilder
      - User clicks Add Field button
      - User navigates to FieldEditor
      - User enters field properties
      - User clicks Save Field
      - System redirects to FormBuilder
      - User clicks Save Form button
      - System shows SuccessPage
`
      const parsed = parseSimplePRD(prdContent)
      const spec = buildPrototypeFromFeature(parsed)
      
      // Check StepEditor page
      const stepEditor = spec.pages.find(p => p.id === 'stepeditor')
      const saveStepBtn = stepEditor?.components.find(c => 
        c.type === 'button' && c.label === 'Save Step'
      )
      expect(saveStepBtn?.navigateTo).toBe('formbuilder')
      
      // Check FieldEditor page
      const fieldEditor = spec.pages.find(p => p.id === 'fieldeditor')
      const saveFieldBtn = fieldEditor?.components.find(c => 
        c.type === 'button' && c.label === 'Save Field'
      )
      expect(saveFieldBtn?.navigateTo).toBe('formbuilder')
      
      // Check FormBuilder page
      const formBuilder = spec.pages.find(p => p.id === 'formbuilder')
      const saveFormBtn = formBuilder?.components.find(c => 
        c.type === 'button' && c.label === 'Save Form'
      )
      expect(saveFormBtn?.navigateTo).toBe('success_page')
    })
  })

  describe('Save Without Navigation', () => {
    it('should handle Save button without explicit navigation', () => {
      const prdContent = `
Product: SimpleApp
Feature: QuickSave
About: Save without navigation

User Journeys:
  - Name: Quick Save
    User: User
    Goal: Save data
    Steps:
      - User navigates to EditPage
      - User modifies content
      - User clicks Save
`
      const parsed = parseSimplePRD(prdContent)
      const spec = buildPrototypeFromFeature(parsed)
      const { container } = render(<PrototypeRenderer spec={spec} />)
      
      // Navigate to EditPage
      expect(container.querySelector('h2')).toHaveTextContent('EditPage')
      
      // Find Save button
      const saveButton = screen.getByRole('button', { name: /Save/i })
      expect(saveButton).toBeInTheDocument()
      
      // Mock window.alert
      const alertMock = jest.spyOn(window, 'alert').mockImplementation()
      
      // Click Save - should show alert since no navigation
      fireEvent.click(saveButton)
      
      expect(alertMock).toHaveBeenCalledWith(
        expect.stringContaining('Save clicked - in a real app this would save the data')
      )
      
      alertMock.mockRestore()
    })
  })

  describe('Submit vs Save Actions', () => {
    it('should differentiate between Save and Submit actions', () => {
      const prdContent = `
Product: DraftSystem
Feature: DraftManagement
About: Save drafts and submit final versions

User Journeys:
  - Name: Draft and Submit
    User: Author
    Goal: Create draft and submit
    Steps:
      - User navigates to Editor
      - User writes content
      - User clicks Save Draft
      - System redirects to DraftsList
      - User navigates to Editor
      - User finalizes content
      - User clicks Submit for Review
      - System redirects to ReviewQueue
`
      const parsed = parseSimplePRD(prdContent)
      const spec = buildPrototypeFromFeature(parsed)
      
      const editorPage = spec.pages.find(p => p.id === 'editor')
      
      // Check Save Draft button
      const saveDraftBtn = editorPage?.components.find(c => 
        c.type === 'button' && c.label === 'Save Draft'
      )
      expect(saveDraftBtn?.action).toBe('save')
      expect(saveDraftBtn?.navigateTo).toBe('draftslist')
      
      // Check Submit button
      const submitBtn = editorPage?.components.find(c => 
        c.type === 'button' && c.label === 'Submit for Review'
      )
      expect(submitBtn?.action).toBe('submit')
      expect(submitBtn?.navigateTo).toBe('reviewqueue')
    })
  })

  describe('Real User Flow Integration', () => {
    it('should complete full expense submission flow with working Save', async () => {
      // Load the actual expense-tracker.yaml
      const fs = require('fs')
      const path = require('path')
      const prdPath = path.join(__dirname, '../../examples/expense-tracker.yaml')
      const prdContent = fs.readFileSync(prdPath, 'utf-8')
      
      const parsed = parseSimplePRD(prdContent)
      const spec = buildPrototypeFromFeature(parsed)
      const { container, debug } = render(<PrototypeRenderer spec={spec} />)
      
      // Log initial state
      console.log('Initial page:', container.querySelector('h2')?.textContent)
      console.log('Available buttons:', Array.from(container.querySelectorAll('button')).map(b => b.textContent))
      
      // Navigate through the expense submission flow
      const addExpenseBtn = screen.getByRole('button', { name: /Add Expense/i })
      fireEvent.click(addExpenseBtn)
      
      await waitFor(() => {
        const pageTitle = container.querySelector('h2')?.textContent
        console.log('After Add Expense click:', pageTitle)
        expect(pageTitle).toBe('AddExpensePage')
      })
      
      // Fill form fields
      const inputs = container.querySelectorAll('input[type="text"], input[type="number"]')
      inputs.forEach((input, idx) => {
        if (input.getAttribute('placeholder')?.includes('amount')) {
          fireEvent.change(input, { target: { value: '125.50' } })
        } else if (input.getAttribute('placeholder')?.includes('category')) {
          fireEvent.change(input, { target: { value: 'Travel' } })
        } else if (input.getAttribute('placeholder')?.includes('description')) {
          fireEvent.change(input, { target: { value: 'Client dinner' } })
        }
      })
      
      // Find and click Save
      const saveBtn = screen.getByRole('button', { name: /Save/i })
      console.log('Save button found:', saveBtn.textContent)
      
      fireEvent.click(saveBtn)
      
      // Verify navigation back to ExpensePage
      await waitFor(() => {
        const pageTitle = container.querySelector('h2')?.textContent
        console.log('After Save click:', pageTitle)
        expect(pageTitle).toBe('ExpensePage')
      })
      
      // Now submit the report
      const submitReportBtn = screen.getByRole('button', { name: /Submit Report/i })
      fireEvent.click(submitReportBtn)
      
      // Should navigate to confirmation
      await waitFor(() => {
        const pageTitle = container.querySelector('h2')?.textContent
        console.log('After Submit Report:', pageTitle)
        expect(pageTitle).toBe('confirmation')
      })
    })
  })
})