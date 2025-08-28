const { parseHierarchicalPRD } = require('./lib/hierarchical-parser')

const loginDSL = `Feature: Simple Login
Description: Basic login system

Components:
  LoginForm():
    shows:
      - Field: Email (required)
      - Field: Password (required)
      - Button: Sign In -> Welcome
      - Button: Forgot Password -> Reset
      
  WelcomeScreen(userName):
    shows:
      - Text: Welcome, {userName}!
      - Button: Logout -> Login

Screens:
  Login:
    - Text: Please Sign In
    - LoginForm()
`

try {
  const spec = parseHierarchicalPRD(loginDSL)
  console.log('Parsed spec:', JSON.stringify(spec, null, 2))
} catch (error) {
  console.error('Parse error:', error.message)
}