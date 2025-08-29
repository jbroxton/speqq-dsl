// Component Library - Pre-defined UI components like shadcn/Material UI

// Element types - basic building blocks
export type ElementType = 
  | 'Input'
  | 'Button' 
  | 'Select'
  | 'Checkbox'
  | 'Radio'
  | 'TextArea'
  | 'Label'
  | 'Text'
  | 'Image'
  | 'Link'
  | 'Divider'
  | 'Switch'
  | 'Slider'
  | 'DatePicker'
  | 'TimePicker'

// Component types - composed UI patterns
export type ComponentType =
  | 'Form'
  | 'Card' 
  | 'Modal'
  | 'Dialog'
  | 'Navbar'
  | 'Sidebar'
  | 'Table'
  | 'List'
  | 'Grid'
  | 'Hero'
  | 'Footer'
  | 'LoginForm'
  | 'SignupForm'
  | 'SearchBar'
  | 'UserProfile'
  | 'Navigation'
  | 'Dashboard'
  | 'SettingsPanel'

// Page types - full layouts
export type PageType =
  | 'HomePage'
  | 'LoginPage'
  | 'SignupPage'
  | 'DashboardPage'
  | 'ProfilePage'
  | 'SettingsPage'
  | 'AboutPage'
  | 'ContactPage'
  | 'LandingPage'

// Element definition
export interface ElementDefinition {
  name: string
  type: ElementType
  props?: {
    required?: string[]
    optional?: string[]
    defaults?: Record<string, any>
  }
  validation?: {
    pattern?: string
    minLength?: number
    maxLength?: number
    required?: boolean
  }
  description?: string
}

// Component definition
export interface ComponentDefinition {
  name: string
  type: ComponentType
  contains?: Array<{
    element: string
    quantity?: 'single' | 'multiple'
    required?: boolean
  }>
  props?: {
    required?: string[]
    optional?: string[]
    defaults?: Record<string, any>
  }
  layout?: 'vertical' | 'horizontal' | 'grid'
  description?: string
}

// Page definition
export interface PageDefinition {
  name: string
  type: PageType
  sections?: Array<{
    name: string
    component: string
    position?: 'header' | 'main' | 'footer' | 'sidebar'
  }>
  layout?: 'single-column' | 'two-column' | 'three-column' | 'sidebar-content'
  description?: string
}

// Component Library class
class ComponentLibrary {
  private elements: Map<string, ElementDefinition> = new Map()
  private components: Map<string, ComponentDefinition> = new Map()
  private pages: Map<string, PageDefinition> = new Map()

  constructor() {
    this.initializeDefaults()
  }

  // Initialize with default components
  private initializeDefaults() {
    // Basic Elements
    this.registerElement({
      name: 'EmailInput',
      type: 'Input',
      props: {
        required: ['placeholder'],
        defaults: { placeholder: 'Enter email', type: 'email' }
      },
      validation: {
        pattern: '^[^@]+@[^@]+\\.[^@]+$',
        required: true
      }
    })

    this.registerElement({
      name: 'PasswordInput',
      type: 'Input',
      props: {
        required: ['placeholder'],
        defaults: { placeholder: 'Enter password', type: 'password' }
      },
      validation: {
        minLength: 8,
        required: true
      }
    })

    this.registerElement({
      name: 'SubmitButton',
      type: 'Button',
      props: {
        required: ['text'],
        defaults: { text: 'Submit', variant: 'primary' }
      }
    })

    // Composite Components
    this.registerComponent({
      name: 'LoginForm',
      type: 'Form',
      contains: [
        { element: 'EmailInput', quantity: 'single', required: true },
        { element: 'PasswordInput', quantity: 'single', required: true },
        { element: 'SubmitButton', quantity: 'single', required: true }
      ],
      layout: 'vertical',
      description: 'Standard login form with email and password'
    })

    this.registerComponent({
      name: 'SearchBar',
      type: 'Form',
      contains: [
        { element: 'SearchInput', quantity: 'single', required: true },
        { element: 'SearchButton', quantity: 'single', required: true }
      ],
      layout: 'horizontal'
    })

    this.registerComponent({
      name: 'UserCard',
      type: 'Card',
      contains: [
        { element: 'Avatar', quantity: 'single', required: false },
        { element: 'NameText', quantity: 'single', required: true },
        { element: 'EmailText', quantity: 'single', required: true }
      ],
      layout: 'vertical'
    })

    // Pages
    this.registerPage({
      name: 'HomePage',
      type: 'HomePage',
      sections: [
        { name: 'header', component: 'Navbar', position: 'header' },
        { name: 'hero', component: 'Hero', position: 'main' },
        { name: 'footer', component: 'Footer', position: 'footer' }
      ],
      layout: 'single-column'
    })

    this.registerPage({
      name: 'LoginPage',
      type: 'LoginPage',
      sections: [
        { name: 'form', component: 'LoginForm', position: 'main' }
      ],
      layout: 'single-column'
    })
  }

  // Register methods
  registerElement(element: ElementDefinition): void {
    this.elements.set(element.name, element)
  }

  registerComponent(component: ComponentDefinition): void {
    this.components.set(component.name, component)
  }

  registerPage(page: PageDefinition): void {
    this.pages.set(page.name, page)
  }

  // Get methods
  getElement(name: string): ElementDefinition | undefined {
    return this.elements.get(name)
  }

  getComponent(name: string): ComponentDefinition | undefined {
    return this.components.get(name)
  }

  getPage(name: string): PageDefinition | undefined {
    return this.pages.get(name)
  }

  // Validation methods
  isValidElement(name: string): boolean {
    return this.elements.has(name)
  }

  isValidComponent(name: string): boolean {
    return this.components.has(name)
  }

  isValidPage(name: string): boolean {
    return this.pages.has(name)
  }

  // Get all available components for autocomplete
  getAllElements(): string[] {
    return Array.from(this.elements.keys())
  }

  getAllComponents(): string[] {
    return Array.from(this.components.keys())
  }

  getAllPages(): string[] {
    return Array.from(this.pages.keys())
  }

  // Parse a requirement and identify components
  parseRequirement(requirement: string): {
    actor?: string
    action?: string
    component?: string
    page?: string
    using?: string[]
  } {
    // Pattern: User can login with LoginForm on LoginPage using email and password
    const pattern = /(\w+)\s+can\s+(\w+)\s+(?:with|using)\s+(\w+)\s+(?:on|in)\s+(\w+)(?:\s+using\s+(.+))?/i
    const match = requirement.match(pattern)
    
    if (match) {
      const result: any = {
        actor: match[1],
        action: match[2],
        component: match[3],
        page: match[4]
      }
      
      // Parse the "using" clause if present
      if (match[5]) {
        result.using = match[5].split(/\s+and\s+|\s*,\s*/)
          .map(s => s.trim())
          .filter(s => s)
      }
      
      return result
    }
    
    // Simpler pattern: User can login
    const simplePattern = /(\w+)\s+can\s+(.+)/i
    const simpleMatch = requirement.match(simplePattern)
    
    if (simpleMatch) {
      return {
        actor: simpleMatch[1],
        action: simpleMatch[2]
      }
    }
    
    return {}
  }
}

// Singleton instance
export const componentLibrary = new ComponentLibrary()