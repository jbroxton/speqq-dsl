import { parseHierarchicalPRD } from '../hierarchical-parser'

describe('Simple Login App', () => {
  it('should parse and expand all components correctly', () => {
    const prd = `Feature: Simple Login
Description: Basic login system

Components:
  LoginForm():
    shows:
      - "Field: Email (required)"
      - "Field: Password (required)"
      - "Button: Sign In -> Welcome"
      - "Button: Forgot Password -> Reset"

  WelcomeScreen(userName):
    shows:
      - "Text: Welcome, {userName}!"
      - "Button: Logout -> Login"

Screens:
  Login:
    - "Text: Please Sign In"
    - LoginForm()
  
  Welcome:
    - WelcomeScreen("User")
  
  Reset:
    - "Text: Reset Your Password"
    - "Field: Email (required)"
    - "Button: Send Reset Link -> Login"
    - "Button: Back -> Login"`

    console.log('Parsing PRD...')
    const spec = parseHierarchicalPRD(prd)
    
    console.log('Pages found:', spec.pages.map(p => p.id))
    
    // Check Login screen
    const loginPage = spec.pages.find(p => p.id === 'login')
    console.log('\nLogin Screen Components:')
    loginPage?.components.forEach((comp, i) => {
      if (comp.type === 'display') {
        console.log(`  ${i}: ${comp.type} - "${comp.content}"`)
      } else if (comp.type === 'button') {
        console.log(`  ${i}: ${comp.type} - "${comp.label}" -> ${comp.navigateTo || 'no navigation'}`)
      } else {
        console.log(`  ${i}: ${comp.type} - "${comp.label}"`)
      }
    })
    
    // Login should have: 1 text + 2 fields + 2 buttons = 5 components
    expect(loginPage?.components).toHaveLength(5)
    
    // Check Welcome screen
    const welcomePage = spec.pages.find(p => p.id === 'welcome')
    console.log('\nWelcome Screen Components:')
    welcomePage?.components.forEach((comp, i) => {
      if (comp.type === 'display') {
        console.log(`  ${i}: ${comp.type} - "${comp.content}"`)
      } else if (comp.type === 'button') {
        console.log(`  ${i}: ${comp.type} - "${comp.label}" -> ${comp.navigateTo || 'no navigation'}`)
      } else {
        console.log(`  ${i}: ${comp.type} - "${comp.label}"`)
      }
    })
    
    // Welcome should have: 1 text + 1 button = 2 components
    expect(welcomePage?.components).toHaveLength(2)
    
    // Check Reset screen
    const resetPage = spec.pages.find(p => p.id === 'reset')
    console.log('\nReset Screen Components:')
    resetPage?.components.forEach((comp, i) => {
      if (comp.type === 'display') {
        console.log(`  ${i}: ${comp.type} - "${comp.content}"`)
      } else if (comp.type === 'button') {
        console.log(`  ${i}: ${comp.type} - "${comp.label}" -> ${comp.navigateTo || 'no navigation'}`)
      } else {
        console.log(`  ${i}: ${comp.type} - "${comp.label}"`)
      }
    })
    
    // Reset should have: 1 text + 1 field + 2 buttons = 4 components
    expect(resetPage?.components).toHaveLength(4)
  })
})