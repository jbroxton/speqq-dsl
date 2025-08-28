import { parseHierarchicalPRD } from '../hierarchical-parser'

describe('Parser Debug', () => {
  it('should show what the parser sees', () => {
    const prd = `
Feature: Test App
Description: Testing components

Components:
  LoginForm(title, buttonText):
    shows:
      - "Text: {title}"
      - "Field: Email (required)"
      - "Button: {buttonText}"

Screens:
  Login:
    - LoginForm("Sign In", "Submit")
`
    console.log('Input PRD:', prd)
    
    const spec = parseHierarchicalPRD(prd)
    console.log('Parsed spec:', JSON.stringify(spec, null, 2))
    
    const loginPage = spec.pages.find(p => p.id === 'login')
    console.log('Login page:', JSON.stringify(loginPage, null, 2))
    console.log('Components on login page:', loginPage?.components)
  })
})