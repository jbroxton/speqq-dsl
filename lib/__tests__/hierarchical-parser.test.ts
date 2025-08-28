import { parseHierarchicalPRD } from '../hierarchical-parser'
import { PrototypeSpec } from '../types'

describe('Hierarchical Parser', () => {
  describe('Component System', () => {
    it('should parse component definitions with parameters', () => {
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
    - Text: Welcome
`
      const spec = parseHierarchicalPRD(prd)
      expect(spec.product.name).toBe('Test App')
    })

    it('should expand component instances with arguments', () => {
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
      const spec = parseHierarchicalPRD(prd)
      const loginPage = spec.pages.find(p => p.id === 'login')
      
      expect(loginPage).toBeDefined()
      expect(loginPage?.components).toHaveLength(3)
      
      // Check that parameters were replaced
      const textComponent = loginPage?.components.find(c => c.type === 'display')
      expect(textComponent?.content).toBe('Sign In')
      
      const buttonComponent = loginPage?.components.find(c => c.type === 'button')
      expect(buttonComponent?.label).toBe('Submit')
    })

    it('should handle multiple component instances with different arguments', () => {
      const prd = `
Feature: Test App
Description: Testing reusable components

Components:
  FormSection(title):
    shows:
      - "Text: {title}"
      - "Field: Input"

Screens:
  Registration:
    - FormSection("Personal Info")
    - FormSection("Account Details")
`
      const spec = parseHierarchicalPRD(prd)
      const regPage = spec.pages.find(p => p.id === 'registration')
      
      expect(regPage?.components).toHaveLength(4) // 2 text + 2 fields
      
      const textComponents = regPage?.components.filter(c => c.type === 'display')
      expect(textComponents?.[0]?.content).toBe('Personal Info')
      expect(textComponents?.[1]?.content).toBe('Account Details')
    })

    it('should handle navigation in component buttons', () => {
      const prd = `
Feature: Test App
Description: Testing navigation in components

Components:
  NavForm(title, target):
    shows:
      - "Text: {title}"
      - "Button: Continue -> {target}"

Screens:
  Step1:
    - NavForm("Step 1", "Step2")
  
  Step2:
    - Text: Step 2 content
`
      const spec = parseHierarchicalPRD(prd)
      const step1Page = spec.pages.find(p => p.id === 'step1')
      
      const buttonComponent = step1Page?.components.find(c => c.type === 'button')
      expect(buttonComponent?.label).toBe('Continue')
      expect(buttonComponent?.navigateTo).toBe('Step2')
    })

    it('should mix component instances with regular elements', () => {
      const prd = `
Feature: Test App
Description: Mixed content

Components:
  Header(title):
    shows:
      - "Text: {title}"

Screens:
  Mixed:
    - Header("Welcome")
    - Text: Regular text
    - Field: Email (required)
    - Header("Another Section")
`
      const spec = parseHierarchicalPRD(prd)
      const mixedPage = spec.pages.find(p => p.id === 'mixed')
      
      expect(mixedPage?.components).toHaveLength(4)
      expect(mixedPage?.components[0]?.type).toBe('display')
      expect(mixedPage?.components[0]?.content).toBe('Welcome')
      expect(mixedPage?.components[1]?.type).toBe('display')
      expect(mixedPage?.components[1]?.content).toBe('Regular text')
      expect(mixedPage?.components[2]?.type).toBe('textInput')
      expect(mixedPage?.components[3]?.type).toBe('display')
      expect(mixedPage?.components[3]?.content).toBe('Another Section')
    })
  })

  describe('Backward Compatibility', () => {
    it('should still parse old format without components', () => {
      const prd = `
feature: Old App
description: Old format

screens:
  Home:
    - Text: Welcome
    - Field: Email
    - Button: Submit
`
      const spec = parseHierarchicalPRD(prd)
      expect(spec.product.name).toBe('Old App')
      
      const homePage = spec.pages.find(p => p.id === 'home')
      expect(homePage?.components).toHaveLength(3)
    })
  })
})