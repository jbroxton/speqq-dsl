import { parseSimplePRD } from './simple-parser'
import { buildPrototypeFromFeature } from './prototype-builder'

// Helper to build prototype from parsed PRD
function buildPrototypeFromPRD(prdContent: string) {
  const parsed = parseSimplePRD(prdContent)
  return buildPrototypeFromFeature(parsed)
}

describe('Prototype Builder', () => {
  describe('Basic PRD to Prototype', () => {
    test('creates default page when no journeys or requirements', () => {
      const prd = `
Feature: SimpleFeature
About: A simple feature
`
      const spec = buildPrototypeFromPRD(prd)
      
      expect(spec.pages).toHaveLength(1)
      expect(spec.pages[0].title).toBe('Main Page')
      expect(spec.pages[0].components).toContainEqual(
        expect.objectContaining({ type: 'display', content: 'SimpleFeature' })
      )
    })

    test('extracts page from simple navigation journey', () => {
      const prd = `
Feature: LoginFeature
User Journeys:
  - Name: Login Flow
    Steps:
      - User navigates to LoginPage
`
      const spec = buildPrototypeFromPRD(prd)
      
      expect(spec.pages).toHaveLength(1)
      expect(spec.pages[0].title).toBe('LoginPage')
      expect(spec.pages[0].id).toBe('login_page')
    })

    test('creates multiple pages from journey', () => {
      const prd = `
Feature: UserFlow
User Journeys:
  - Name: Complete Flow
    Steps:
      - User navigates to HomePage
      - User clicks signup
      - User navigates to SignupPage
      - System redirects to DashboardPage
`
      const spec = buildPrototypeFromPRD(prd)
      
      expect(spec.pages).toHaveLength(3)
      const pageTitles = spec.pages.map((p: any) => p.title)
      expect(pageTitles).toContain('HomePage')
      expect(pageTitles).toContain('SignupPage')
      expect(pageTitles).toContain('DashboardPage')
    })

    test('adds buttons from journey clicks', () => {
      const prd = `
Feature: ClickFlow
User Journeys:
  - Name: Button Flow
    Steps:
      - User navigates to HomePage
      - User clicks Create button
      - User clicks Save
`
      const spec = buildPrototypeFromPRD(prd)
      
      const homePage = spec.pages.find((p: any) => p.title === 'HomePage')
      expect(homePage.components).toContainEqual(
        expect.objectContaining({ type: 'button', label: 'Create' })
      )
      expect(homePage.components).toContainEqual(
        expect.objectContaining({ type: 'button', label: 'Save' })
      )
    })

    test('adds form fields from journey steps', () => {
      const prd = `
Feature: FormFeature
User Journeys:
  - Name: Create Note
    Steps:
      - User navigates to CreatePage
      - User fills in title
      - User enters content
`
      const spec = buildPrototypeFromPRD(prd)
      
      const createPage = spec.pages.find((p: any) => p.title === 'CreatePage')
      expect(createPage.components).toContainEqual(
        expect.objectContaining({ type: 'textInput', label: 'Title' })
      )
      expect(createPage.components).toContainEqual(
        expect.objectContaining({ type: 'textInput', label: 'Content' })
      )
    })
  })

  describe('Requirements Parsing', () => {
    test('parses component library components', () => {
      const prd = `
Feature: LoginFeature
Requirements:
  Functional:
    - User can login with LoginForm on LoginPage using email and password
`
      const spec = buildPrototypeFromPRD(prd)
      
      const loginPage = spec.pages.find((p: any) => p.title === 'LoginPage')
      expect(loginPage).toBeDefined()
      expect(loginPage.components).toContainEqual(
        expect.objectContaining({ type: 'input', label: 'Enter email' })
      )
      expect(loginPage.components).toContainEqual(
        expect.objectContaining({ type: 'input', label: 'Enter password' })
      )
      expect(loginPage.components).toContainEqual(
        expect.objectContaining({ type: 'button', label: 'Submit' })
      )
    })

    test('handles simple action requirements', () => {
      const prd = `
Feature: NotesFeature
Requirements:
  Functional:
    - User can create notes
    - User can view notes
    - User can search notes
`
      const spec = buildPrototypeFromPRD(prd)
      
      const mainPage = spec.pages[0]
      expect(mainPage.components).toContainEqual(
        expect.objectContaining({ type: 'button', label: 'Create New' })
      )
      expect(mainPage.components).toContainEqual(
        expect.objectContaining({ type: 'display', content: expect.stringContaining('displayed here') })
      )
      expect(mainPage.components).toContainEqual(
        expect.objectContaining({ type: 'textInput', label: 'Search' })
      )
    })

    test('creates pages from requirements if not in journeys', () => {
      const prd = `
Feature: MultiPageFeature
Requirements:
  Functional:
    - User can search with SearchBar on SearchPage
    - User can view with DetailView on DetailPage
`
      const spec = buildPrototypeFromPRD(prd)
      
      const pageTitles = spec.pages.map((p: any) => p.title)
      expect(pageTitles).toContain('SearchPage')
      expect(pageTitles).toContain('DetailPage')
    })
  })

  describe('Complete Notes App Example', () => {
    test('builds full notes app prototype', () => {
      const prd = `
Product: NotesApp
Feature: NoteManagement
User: User

About:
  A simple note-taking application where users can create, edit, and organize notes

User Journeys:
  - Name: Create Note
    User: User
    Steps:
      - User navigates to NotesPage
      - User clicks Create button
      - User navigates to CreateNotePage
      - User fills in title
      - User enters content
      - User clicks Save
      - System redirects to NotesPage

  - Name: View Notes
    User: User
    Steps:
      - User navigates to NotesPage
      - User sees list of notes
      - User clicks on a note
      - System navigates to NoteDetailPage

Requirements:
  Functional:
    - User can create notes
    - User can search notes
    - User can delete notes
`
      const spec = buildPrototypeFromPRD(prd)
      
      // Check pages created
      expect(spec.pages).toHaveLength(3)
      const pageTitles = spec.pages.map((p: any) => p.title)
      expect(pageTitles).toContain('NotesPage')
      expect(pageTitles).toContain('CreateNotePage')
      expect(pageTitles).toContain('NoteDetailPage')
      
      // Check NotesPage components
      const notesPage = spec.pages.find((p: any) => p.title === 'NotesPage')
      expect(notesPage.components).toContainEqual(
        expect.objectContaining({ type: 'button', label: 'Create' })
      )
      expect(notesPage.components).toContainEqual(
        expect.objectContaining({ type: 'textInput', label: 'Search' })
      )
      
      // Check CreateNotePage components
      const createPage = spec.pages.find((p: any) => p.title === 'CreateNotePage')
      expect(createPage.components).toContainEqual(
        expect.objectContaining({ type: 'textInput', label: 'Title' })
      )
      expect(createPage.components).toContainEqual(
        expect.objectContaining({ type: 'textInput', label: 'Content' })
      )
      expect(createPage.components).toContainEqual(
        expect.objectContaining({ type: 'button', label: 'Save' })
      )
      
      // Check navigation
      expect(notesPage.components).toContainEqual(
        expect.objectContaining({ 
          type: 'button', 
          navigateTo: 'createnote_page'
        })
      )
    })
  })

  describe('Language Simplification', () => {
    test('handles natural language variations', () => {
      const variations = [
        'User goes to LoginPage',
        'User opens LoginPage', 
        'User visits LoginPage',
        'User lands on LoginPage',
        'User arrives at LoginPage'
      ]
      
      variations.forEach(step => {
        const prd = `
Feature: TestFeature
User Journeys:
  - Name: Test
    Steps:
      - ${step}
`
        const spec = buildPrototypeFromPRD(prd)
        expect(spec.pages[0].title).toBe('LoginPage')
      })
    })

    test('handles button click variations', () => {
      const variations = [
        'User clicks Submit',
        'User clicks on Submit button',
        'User clicks the Submit button',
        'User clicks Submit button'
      ]
      
      variations.forEach(step => {
        const prd = `
Feature: TestFeature
User Journeys:
  - Name: Test
    Steps:
      - User navigates to TestPage
      - ${step}
`
        const spec = buildPrototypeFromPRD(prd)
        const page = spec.pages[0]
        expect(page.components).toContainEqual(
          expect.objectContaining({ type: 'button', label: 'Submit' })
        )
      })
    })

    test('infers form fields from context', () => {
      const prd = `
Feature: SmartForm
User Journeys:
  - Name: User Registration
    Steps:
      - User navigates to SignupPage
      - User enters email, password, and name
      - User clicks Register
`
      const spec = buildPrototypeFromPRD(prd)
      
      const signupPage = spec.pages[0]
      // Should intelligently create fields even from compound statement
      expect(signupPage.components.length).toBeGreaterThan(1)
      expect(signupPage.components).toContainEqual(
        expect.objectContaining({ type: 'button', label: 'Register' })
      )
    })
  })

  describe('Navigation and Back Button', () => {
    test('adds back button to all pages except first', () => {
      const prd = `
Feature: NavigationTest
User Journeys:
  - Name: Multi-page flow
    Steps:
      - User navigates to HomePage
      - User navigates to SettingsPage
      - User navigates to ProfilePage
`
      const spec = buildPrototypeFromPRD(prd)
      
      expect(spec.pages).toHaveLength(3)
      
      // First page should NOT have back button
      const homePage = spec.pages.find(p => p.title === 'HomePage')
      expect(homePage.components.find(c => c.id === 'back_button')).toBeUndefined()
      
      // Other pages should have back button
      const settingsPage = spec.pages.find(p => p.title === 'SettingsPage')
      expect(settingsPage.components[0]).toEqual(
        expect.objectContaining({ 
          id: 'back_button', 
          type: 'button', 
          label: '← Back',
          action: 'nav:back'
        })
      )
      
      const profilePage = spec.pages.find(p => p.title === 'ProfilePage')
      expect(profilePage.components[0]).toEqual(
        expect.objectContaining({ 
          id: 'back_button', 
          type: 'button', 
          label: '← Back',
          action: 'nav:back'
        })
      )
    })

    test('parses back navigation patterns', () => {
      const prd = `
Feature: BackNavTest
User Journeys:
  - Name: Back navigation
    Steps:
      - User navigates to MainPage
      - User navigates to DetailsPage
      - User clicks Back button
      - User returns to previous page
`
      const spec = buildPrototypeFromPRD(prd)
      
      const detailsPage = spec.pages.find(p => p.title === 'DetailsPage')
      expect(detailsPage.components).toContainEqual(
        expect.objectContaining({ 
          id: 'back_button',
          action: 'nav:back'
        })
      )
    })

    test('handles specific page return navigation', () => {
      const prd = `
Feature: SpecificBackNav
User Journeys:
  - Name: Return to specific page
    Steps:
      - User navigates to HomePage
      - User navigates to SearchPage
      - User navigates to ResultsPage
      - User returns to HomePage
`
      const spec = buildPrototypeFromPRD(prd)
      
      // Should create all three pages
      expect(spec.pages).toHaveLength(3)
      expect(spec.pages.map(p => p.title)).toContain('HomePage')
      expect(spec.pages.map(p => p.title)).toContain('SearchPage')
      expect(spec.pages.map(p => p.title)).toContain('ResultsPage')
    })
  })

  describe('Save Button Integration Tests', () => {
    test('Save button navigates to correct page', () => {
      const prd = `
Product: ExpenseTracker
Feature: ExpenseManagement
About: Help employees track expenses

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
    Requirements:
      - User can create expenses with ExpenseForm on AddExpensePage
`
      const spec = buildPrototypeFromPRD(prd)
      
      // Check pages are created
      expect(spec.pages).toHaveLength(2)
      expect(spec.pages.map(p => p.title)).toContain('ExpensePage')
      expect(spec.pages.map(p => p.title)).toContain('AddExpensePage')
      
      // Find AddExpensePage
      const addExpensePage = spec.pages.find(p => p.title === 'AddExpensePage')
      expect(addExpensePage).toBeDefined()
      
      // Find Save button
      const saveButton = addExpensePage!.components.find(c => c.label === 'Save')
      expect(saveButton).toBeDefined()
      expect(saveButton).toMatchObject({
        type: 'button',
        label: 'Save',
        action: 'save',
        navigateTo: 'expense_page'
      })
      
      // Verify it actually navigates
      console.log('Save button:', saveButton)
    })

    test('Submit button works correctly', () => {
      const prd = `
Feature: FormSubmission
User Journeys:
  - Name: Submit Form
    Steps:
      - User navigates to FormPage
      - User fills in details
      - User clicks Submit
      - System shows SuccessPage
`
      const spec = buildPrototypeFromPRD(prd)
      
      const formPage = spec.pages.find(p => p.title === 'FormPage')
      const submitButton = formPage!.components.find(c => c.label === 'Submit')
      
      expect(submitButton).toMatchObject({
        type: 'button',
        label: 'Submit',
        action: 'submit',
        navigateTo: 'success_page'
      })
    })
  })

  describe('Error Handling', () => {
    test('handles missing feature gracefully', () => {
      const prd = `
Product: TestProduct
`
      const spec = buildPrototypeFromPRD(prd)
      
      expect(spec.pages).toHaveLength(1)
      expect(spec.pages[0].title).toBe('Main Page')
    })

    test('handles empty requirements', () => {
      const prd = `
Feature: TestFeature
Requirements:
  Functional:
`
      const spec = buildPrototypeFromPRD(prd)
      
      expect(spec.pages).toBeDefined()
      expect(spec.pages.length).toBeGreaterThan(0)
    })
  })
})