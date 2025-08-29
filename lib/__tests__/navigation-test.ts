import { parseSimplePRD } from '../simple-parser'
import { buildPrototypeFromFeature } from '../prototype-builder'

describe('Navigation and Back Button Support', () => {
  test('parses back navigation patterns in journeys', () => {
    const prdContent = `
Feature: NavigationTest
About: Test navigation patterns

User Journeys:
  - Name: Navigation Flow
    User: User
    Goal: Test navigation
    Steps:
      - User navigates to HomePage
      - User clicks Login button
      - User navigates to LoginPage
      - User enters credentials
      - User clicks Back button
      - User returns to HomePage
      - User navigates to ProfilePage
      - User returns to previous page
      - User navigates back to HomePage
`
    
    const parsed = parseSimplePRD(prdContent)
    const spec = buildPrototypeFromFeature(parsed)
    
    // Should create pages from navigation
    expect(spec.pages.length).toBe(3)
    const pageNames = spec.pages.map(p => p.title)
    expect(pageNames).toContain('HomePage')
    expect(pageNames).toContain('LoginPage')
    expect(pageNames).toContain('ProfilePage')
  })
  
  test('adds back buttons to all pages except the first', () => {
    const prdContent = `
Feature: BackButtonTest
About: Test automatic back buttons

User Journeys:
  - Name: Multi-Page Flow
    User: User
    Goal: Navigate between pages
    Steps:
      - User opens DashboardPage
      - User navigates to SettingsPage
      - User navigates to ProfilePage
      - User navigates to HelpPage
`
    
    const parsed = parseSimplePRD(prdContent)
    const spec = buildPrototypeFromFeature(parsed)
    
    // DashboardPage should NOT have a back button (it's the entry page)
    const dashboardPage = spec.pages.find(p => p.title === 'DashboardPage')
    expect(dashboardPage).toBeDefined()
    const dashboardBackButton = dashboardPage!.components.find(c => c.id === 'back_button')
    expect(dashboardBackButton).toBeUndefined()
    
    // All other pages should have back buttons
    const settingsPage = spec.pages.find(p => p.title === 'SettingsPage')
    expect(settingsPage).toBeDefined()
    const settingsBackButton = settingsPage!.components.find(c => c.id === 'back_button')
    expect(settingsBackButton).toBeDefined()
    expect(settingsBackButton?.type).toBe('button')
    expect(settingsBackButton?.label).toBe('← Back')
    expect(settingsBackButton?.action).toBe('nav:back')
    
    const profilePage = spec.pages.find(p => p.title === 'ProfilePage')
    expect(profilePage).toBeDefined()
    expect(profilePage!.components.find(c => c.id === 'back_button')).toBeDefined()
    
    const helpPage = spec.pages.find(p => p.title === 'HelpPage')
    expect(helpPage).toBeDefined()
    expect(helpPage!.components.find(c => c.id === 'back_button')).toBeDefined()
  })
  
  test('handles back navigation requirements', () => {
    const prdContent = `
Feature: BackRequirements
About: Test back navigation in requirements

User Journeys:
  - Name: Settings Flow
    User: User
    Goal: Configure settings
    Steps:
      - User navigates to MainPage
      - User opens SettingsPage
    Requirements:
      - User can navigate back on SettingsPage
      - System shall show back button on SettingsPage
`
    
    const parsed = parseSimplePRD(prdContent)
    const spec = buildPrototypeFromFeature(parsed)
    
    // SettingsPage should have a back button
    const settingsPage = spec.pages.find(p => p.title === 'SettingsPage')
    expect(settingsPage).toBeDefined()
    const backButton = settingsPage!.components.find(c => c.id === 'back_button')
    expect(backButton).toBeDefined()
  })
  
  test('back button appears at the beginning of components', () => {
    const prdContent = `
Feature: ButtonPosition
About: Test back button positioning

User Journeys:
  - Name: Form Flow
    User: User
    Goal: Fill out form
    Steps:
      - User navigates to HomePage
      - User clicks Create button
      - User navigates to FormPage
      - User enters name
      - User enters email
      - User clicks Submit
`
    
    const parsed = parseSimplePRD(prdContent)
    const spec = buildPrototypeFromFeature(parsed)
    
    const formPage = spec.pages.find(p => p.title === 'FormPage')
    expect(formPage).toBeDefined()
    
    // Back button should be the first component
    expect(formPage!.components[0].id).toBe('back_button')
    expect(formPage!.components[0].type).toBe('button')
    expect(formPage!.components[0].label).toBe('← Back')
  })
})