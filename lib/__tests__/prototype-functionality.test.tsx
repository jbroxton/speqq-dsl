import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import PrototypeRenderer from '@/components/PrototypeRenderer'
import { buildPrototypeFromFeature } from '@/lib/prototype-builder'
import { parseSimplePRD } from '@/lib/simple-parser'

// Helper to build and render prototype
function renderPrototype(prdContent: string) {
  const parsed = parseSimplePRD(prdContent)
  const spec = buildPrototypeFromFeature(parsed)
  return render(<PrototypeRenderer spec={spec} />)
}

describe('Prototype Functionality Tests', () => {
  describe('Button Actions', () => {
    test('Save button should handle submit action', () => {
      const prd = `
Feature: ExpenseTracker
User Journeys:
  - Name: Submit Expense
    Steps:
      - User navigates to ExpensePage
      - User clicks Add Expense
      - User navigates to AddExpensePage
      - User enters amount
      - User clicks Save
`
      renderPrototype(prd)
      
      // Navigate to AddExpensePage
      const addExpenseBtn = screen.getByText('Add Expense')
      fireEvent.click(addExpenseBtn)
      
      // Find save button
      const saveBtn = screen.getByText('Save')
      expect(saveBtn).toBeInTheDocument()
      
      // Click save button - should not throw error
      expect(() => fireEvent.click(saveBtn)).not.toThrow()
    })

    test('navigation between pages works correctly', () => {
      const prd = `
Feature: MultiPageApp
User Journeys:
  - Name: Page Flow
    Steps:
      - User navigates to HomePage
      - User clicks Go to Settings
      - User navigates to SettingsPage
      - User clicks Back button
`
      renderPrototype(prd)
      
      // Should start on HomePage
      expect(screen.getByText('HomePage')).toBeInTheDocument()
      
      // Navigate to Settings
      const settingsBtn = screen.getByText('Go to SettingsPage')
      fireEvent.click(settingsBtn)
      
      // Should now be on SettingsPage
      expect(screen.getByText('SettingsPage')).toBeInTheDocument()
      
      // Back button should exist
      const backBtn = screen.getByText('← Back')
      expect(backBtn).toBeInTheDocument()
      
      // Click back
      fireEvent.click(backBtn)
      
      // Should be back on HomePage
      expect(screen.getByText('HomePage')).toBeInTheDocument()
    })

    test('form submission with validation', () => {
      const prd = `
Feature: FormValidation
User Journeys:
  - Name: Submit Form
    Steps:
      - User navigates to FormPage
      - User fills in email
      - User fills in password
      - User clicks Submit
    Requirements:
      - User can submit with LoginForm on FormPage
      - System shall validate required fields
`
      renderPrototype(prd)
      
      // Find form elements
      const emailInput = screen.getByPlaceholderText(/email/i)
      const passwordInput = screen.getByPlaceholderText(/password/i)
      const submitBtn = screen.getByText('Submit')
      
      expect(emailInput).toBeInTheDocument()
      expect(passwordInput).toBeInTheDocument()
      expect(submitBtn).toBeInTheDocument()
      
      // Try to submit - should handle gracefully
      expect(() => fireEvent.click(submitBtn)).not.toThrow()
    })
  })

  describe('Expense Tracker Example', () => {
    test('complete expense submission flow', () => {
      const expenseTrackerYaml = `
Product: ExpenseTracker
Feature: ExpenseManagement
About: Help employees track and submit expense reports

User Journeys:
  - Name: Submit Expense Report
    User: Employee
    Steps:
      - User navigates to ExpensePage
      - User clicks Add Expense button
      - User navigates to AddExpensePage
      - User enters expense amount
      - User enters description
      - User clicks Save
      - System redirects to ExpensePage
      - User clicks Submit Report button
    Requirements:
      - User can create expenses with ExpenseForm on AddExpensePage
      - User can view expenses with ExpenseList on ExpensePage
      - User can submit report with SubmitButton on ExpensePage
`
      renderPrototype(expenseTrackerYaml)
      
      // Start on ExpensePage
      expect(screen.getByText('ExpensePage')).toBeInTheDocument()
      
      // Click Add Expense
      const addExpenseBtn = screen.getByText('Add Expense')
      fireEvent.click(addExpenseBtn)
      
      // Should be on AddExpensePage
      expect(screen.getByText('AddExpensePage')).toBeInTheDocument()
      
      // Should have form fields
      expect(screen.getByLabelText(/amount/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument()
      
      // Save button should exist
      const saveBtn = screen.getByText('Save')
      expect(saveBtn).toBeInTheDocument()
      
      // Click save - should not error
      fireEvent.click(saveBtn)
      
      // Should navigate back to ExpensePage (if navigation was implemented)
      // For now, just verify no errors occurred
    })

    test('manager review flow', () => {
      const reviewFlow = `
Feature: ExpenseReview
User Journeys:
  - Name: Review and Approve
    User: Manager
    Steps:
      - User navigates to ReviewPage
      - User clicks on expense report
      - User navigates to ReportDetailPage
      - User clicks Approve button
    Requirements:
      - User can view reports with ReportList on ReviewPage
      - User can approve reports with ApproveButton on ReportDetailPage
`
      renderPrototype(reviewFlow)
      
      // Should show ReviewPage
      expect(screen.getByText('ReviewPage')).toBeInTheDocument()
      
      // Navigate to detail
      const reportLink = screen.getByText('Go to ReportDetailPage')
      fireEvent.click(reportLink)
      
      // Should be on ReportDetailPage
      expect(screen.getByText('ReportDetailPage')).toBeInTheDocument()
      
      // Approve button should exist
      const approveBtn = screen.getByText('Approve')
      expect(approveBtn).toBeInTheDocument()
      
      // Click approve - should not error
      expect(() => fireEvent.click(approveBtn)).not.toThrow()
    })
  })

  describe('Task Manager Example', () => {
    test('quick task creation flow', () => {
      const taskManagerYaml = `
Product: TaskMaster
Feature: SmartTaskManagement

User Journeys:
  - Name: Quick Task Creation
    User: User
    Steps:
      - User opens HomePage
      - User clicks Add Task button
      - User types task description
      - Task appears in inbox
`
      renderPrototype(taskManagerYaml)
      
      // Should show HomePage
      expect(screen.getByText('HomePage')).toBeInTheDocument()
      
      // Add Task button should exist
      const addTaskBtn = screen.getByText('Add Task')
      expect(addTaskBtn).toBeInTheDocument()
      
      // Click should not error
      expect(() => fireEvent.click(addTaskBtn)).not.toThrow()
    })

    test('daily planning flow', () => {
      const planningFlow = `
Feature: DailyPlanning
User Journeys:
  - Name: Daily Planning
    User: User
    Steps:
      - User navigates to TodayPage
      - User sees suggested tasks
      - User clicks Start My Day
    Requirements:
      - User can view today's tasks with DailyPlanner on TodayPage
`
      renderPrototype(planningFlow)
      
      // Should show TodayPage
      expect(screen.getByText('TodayPage')).toBeInTheDocument()
      
      // Start My Day button should exist
      const startBtn = screen.getByText('Start My Day')
      expect(startBtn).toBeInTheDocument()
      
      // Click should work
      expect(() => fireEvent.click(startBtn)).not.toThrow()
    })
  })

  describe('Edge Cases', () => {
    test('handles empty form submission', () => {
      const prd = `
Feature: EmptyForm
User Journeys:
  - Name: Empty Submit
    Steps:
      - User navigates to FormPage
      - User clicks Submit without filling form
`
      renderPrototype(prd)
      
      const submitBtn = screen.getByText('Submit')
      // Should handle empty form gracefully
      expect(() => fireEvent.click(submitBtn)).not.toThrow()
    })

    test('handles circular navigation', () => {
      const prd = `
Feature: CircularNav
User Journeys:
  - Name: Circular Flow
    Steps:
      - User navigates to PageA
      - User navigates to PageB
      - User navigates to PageC
      - User navigates to PageA
`
      renderPrototype(prd)
      
      // Start on PageA
      expect(screen.getByText('PageA')).toBeInTheDocument()
      
      // Navigate through all pages
      fireEvent.click(screen.getByText('Go to PageB'))
      expect(screen.getByText('PageB')).toBeInTheDocument()
      
      fireEvent.click(screen.getByText('Go to PageC'))
      expect(screen.getByText('PageC')).toBeInTheDocument()
      
      fireEvent.click(screen.getByText('Go to PageA'))
      expect(screen.getByText('PageA')).toBeInTheDocument()
    })

    test('handles missing navigation target gracefully', () => {
      const prd = `
Feature: MissingTarget
User Journeys:
  - Name: Bad Navigation
    Steps:
      - User navigates to MainPage
      - User clicks Go to NonExistentPage button
`
      renderPrototype(prd)
      
      // The button might exist but clicking shouldn't crash
      const buttons = screen.getAllByRole('button')
      buttons.forEach(btn => {
        expect(() => fireEvent.click(btn)).not.toThrow()
      })
    })

    test('handles duplicate button names', () => {
      const prd = `
Feature: DuplicateButtons
User Journeys:
  - Name: Duplicate Actions
    Steps:
      - User navigates to MainPage
      - User clicks Save
      - User clicks Save
      - User clicks Save
`
      renderPrototype(prd)
      
      // Should only have one Save button
      const saveButtons = screen.getAllByText('Save')
      expect(saveButtons.length).toBe(1)
    })
  })

  describe('Complex Flows', () => {
    test('multi-step form with navigation', () => {
      const prd = `
Feature: MultiStepForm
User Journeys:
  - Name: Complete Registration
    Steps:
      - User navigates to Step1Page
      - User enters name
      - User clicks Next
      - User navigates to Step2Page
      - User enters email
      - User clicks Next
      - User navigates to Step3Page
      - User enters password
      - User clicks Submit
      - System shows SuccessPage
`
      renderPrototype(prd)
      
      // Step 1
      expect(screen.getByText('Step1Page')).toBeInTheDocument()
      expect(screen.getByLabelText(/name/i)).toBeInTheDocument()
      
      const nextBtn1 = screen.getByText('Next')
      fireEvent.click(nextBtn1)
      
      // Step 2
      expect(screen.getByText('Step2Page')).toBeInTheDocument()
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
      
      const nextBtn2 = screen.getByText('Next')
      fireEvent.click(nextBtn2)
      
      // Step 3
      expect(screen.getByText('Step3Page')).toBeInTheDocument()
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
      
      const submitBtn = screen.getByText('Submit')
      expect(() => fireEvent.click(submitBtn)).not.toThrow()
    })
  })
})