import * as yaml from 'js-yaml'
import { PrototypeSpec, Component, Page, Layout, ComponentDefinition, Navigation, Requirements } from './types'

interface PRDDocument {
  Feature?: string
  feature?: string  // Keep backward compatibility
  Description?: string
  description?: string
  Devices?: string[]
  Users?: string[]
  Requirements?: {
    functional?: string[]
    performance?: string[]
    security?: string[]
    business?: string[]
  }
  requirements?: {
    functional?: string[]
    performance?: string[]
    security?: string[]
    business?: string[]
  }
  Components?: { [key: string]: any }
  components?: { [key: string]: any }
  Screens?: { [key: string]: any }
  screens?: { [key: string]: any }
  global?: any[]  // Keep backward compatibility
}

// Store for component definitions
const componentRegistry: Map<string, ComponentDefinition> = new Map()

// Generate components from requirement strings like "User can navigate with sidebar"
function generateComponentFromRequirement(requirement: string): Component | Navigation | null {
  const req = requirement.trim()
  
  // Navigation patterns
  if (/user\s+can\s+navigate\s+with\s+sidebar/i.test(req)) {
    return {
      id: 'sidebar_nav',
      type: 'navigation',
      style: 'sidebar',
      items: [
        { label: 'Dashboard', target: 'dashboard' },
        { label: 'Projects', target: 'projects' },
        { label: 'Tasks', target: 'tasks' },
        { label: 'Settings', target: 'settings' }
      ]
    } as Navigation
  }
  
  if (/user\s+can\s+navigate\s+with\s+tabs/i.test(req)) {
    return {
      id: 'tabs_nav',
      type: 'navigation',
      style: 'tabs',
      items: [
        { label: 'Overview', target: 'overview' },
        { label: 'Details', target: 'details' },
        { label: 'History', target: 'history' }
      ]
    } as Navigation
  }
  
  if (/user\s+can\s+navigate\s+with\s+menu/i.test(req)) {
    return {
      id: 'menu_nav',
      type: 'navigation',
      style: 'menu',
      items: [
        { label: 'File', target: 'file' },
        { label: 'Edit', target: 'edit' },
        { label: 'View', target: 'view' },
        { label: 'Help', target: 'help' }
      ]
    } as Navigation
  }
  
  // Auth patterns
  if (/user\s+can\s+(?:login|sign\s+in)/i.test(req)) {
    // Return null - we'll expand this to multiple components
    return null
  }
  
  if (/user\s+can\s+(?:logout|sign\s+out)/i.test(req)) {
    return {
      id: 'logout_button',
      type: 'button',
      label: 'Sign Out',
      action: 'nav:login'
    } as Component
  }
  
  // Form patterns
  if (/user\s+can\s+submit\s+(?:the\s+)?form/i.test(req)) {
    return {
      id: 'submit_button',
      type: 'button',
      label: 'Submit',
      action: 'submit'
    } as Component
  }
  
  if (/user\s+can\s+cancel/i.test(req)) {
    return {
      id: 'cancel_button',
      type: 'button',
      label: 'Cancel',
      action: 'nav:back'
    } as Component
  }
  
  // Search pattern
  if (/user\s+can\s+search/i.test(req)) {
    return {
      id: 'search_field',
      type: 'textInput',
      label: 'Search',
      placeholder: 'Search...'
    } as Component
  }
  
  // Filter pattern
  if (/user\s+can\s+filter/i.test(req)) {
    return {
      id: 'filter_dropdown',
      type: 'dropdown',
      label: 'Filter',
      options: ['All', 'Active', 'Inactive'],
      default: 'All'
    } as Component
  }
  
  return null
}

// Generate multiple components for complex requirements
function expandComplexRequirement(requirement: string): Component[] {
  const components: Component[] = []
  
  // Login form expansion
  if (/user\s+can\s+(?:login|sign\s+in)/i.test(requirement)) {
    components.push(
      {
        id: 'login_heading',
        type: 'display',
        content: 'Sign In',
        style: 'heading'
      },
      {
        id: 'email_field',
        type: 'textInput',
        label: 'Email',
        placeholder: 'Enter your email',
        required: true
      },
      {
        id: 'password_field',
        type: 'textInput',
        label: 'Password',
        placeholder: 'Enter your password',
        required: true
      },
      {
        id: 'login_button',
        type: 'button',
        label: 'Sign In',
        action: 'submit'
      }
    )
  }
  
  // Register form expansion
  if (/user\s+can\s+(?:register|sign\s+up)/i.test(requirement)) {
    components.push(
      {
        id: 'register_heading',
        type: 'display',
        content: 'Create Account',
        style: 'heading'
      },
      {
        id: 'name_field',
        type: 'textInput',
        label: 'Full Name',
        required: true
      },
      {
        id: 'email_field',
        type: 'textInput',
        label: 'Email',
        required: true
      },
      {
        id: 'password_field',
        type: 'textInput',
        label: 'Password',
        required: true
      },
      {
        id: 'register_button',
        type: 'button',
        label: 'Create Account',
        action: 'submit'
      }
    )
  }
  
  return components
}

// Parse the YAML-like hierarchical format
export function parseHierarchicalPRD(content: string): PrototypeSpec {
  try {
    // Parse YAML
    const doc = yaml.load(content) as PRDDocument
    
    // Clear component registry for fresh parse
    componentRegistry.clear()
    
    // Get feature name (support both Feature and feature)
    const featureName = doc.Feature || doc.feature
    if (!featureName) {
      throw new Error('Feature name is required')
    }
    
    // Process component definitions if they exist
    const components = doc.Components || doc.components
    if (components) {
      processComponentDefinitions(components)
    }
    
    // Process global scope elements
    let globalSidebar: Navigation | undefined
    let globalHeader: Navigation | undefined
    let globalTabs: Navigation | undefined
    
    if (doc.global && Array.isArray(doc.global)) {
      // console.log('Processing global elements:', doc.global)
      
      doc.global.forEach(item => {
        // Parse each global element
        let elementStr = ''
        
        if (typeof item === 'string') {
          elementStr = item
        } else if (typeof item === 'object') {
          const key = Object.keys(item)[0]
          const value = item[key]
          if (Array.isArray(value)) {
            elementStr = `${key}: [${value.join(', ')}]`
          } else {
            elementStr = `${key}: ${value}`
          }
        }
        
        // console.log('Parsing global element:', elementStr)
        const parsed = parseStringElement(elementStr, undefined)
        
        if (parsed && parsed.type === 'navigation') {
          if (parsed.style === 'sidebar') {
            globalSidebar = parsed
          } else if (parsed.style === 'menu') {
            globalHeader = parsed
          } else if (parsed.style === 'tabs') {
            globalTabs = parsed
          }
        }
      })
    }
    
    const pages: Page[] = []
    
    // Process each screen (support both Screens and screens)
    const screens = doc.Screens || doc.screens || {}
    for (const [screenName, screenContent] of Object.entries(screens)) {
      // console.log(`Processing screen ${screenName}:`, screenContent) // Debug log
      const page = processScreen(screenName, screenContent)
      
      // Apply global navigation to each page if not already set
      if (globalSidebar && !page.sidebar) {
        page.sidebar = globalSidebar
      }
      if (globalHeader && !page.header) {
        page.header = globalHeader
      }
      if (globalTabs && !page.tabs) {
        page.tabs = globalTabs
      }
      
      pages.push(page)
    }
    
    // Process requirements if they exist
    const requirements = doc.Requirements || doc.requirements
    
    return {
      version: 1,
      product: {
        id: normalizeId(featureName),
        name: featureName,
        description: doc.Description || doc.description
      },
      requirements: requirements ? {
        functional: requirements.functional || [],
        performance: requirements.performance || [],
        security: requirements.security || [],
        business: requirements.business || []
      } : undefined,
      pages
    }
  } catch (error: any) {
    throw new Error(`Failed to parse PRD: ${error.message}`)
  }
}

function processScreen(name: string, content: any): Page {
  const page: Page = {
    id: normalizeId(name),
    title: name,
    layout: 'single' as Layout,
    components: []
  }
  
  // console.log(`Processing screen content for ${name}:`, content)
  
  // Content should be an array of elements
  if (Array.isArray(content)) {
    content.forEach((item, index) => {
      // console.log(`  Processing item ${index}:`, item)
      
      // Each item is either a string or an object with a single key
      if (typeof item === 'string') {
        // Check if it's a "user can" requirement
        if (/^user\s+can\s+/i.test(item.trim())) {
          // Generate component from requirement
          const component = generateComponentFromRequirement(item)
          if (component) {
            // Check if it's navigation
            if (component.type === 'navigation') {
              const nav = component as Navigation
              if (nav.style === 'sidebar') {
                page.sidebar = nav
              } else if (nav.style === 'tabs') {
                page.tabs = nav
              } else if (nav.style === 'menu') {
                page.header = nav
              }
            } else {
              page.components.push(component)
            }
          } else {
            // Check for complex requirements that expand to multiple components
            const expandedComponents = expandComplexRequirement(item)
            if (expandedComponents.length > 0) {
              page.components.push(...expandedComponents)
            }
          }
        }
        // Check if it's a component instance
        else if (item.match(/^(\w+)(?:\(.*?\))?$/) && componentRegistry.has(item.match(/^(\w+)/)?.[1] || '')) {
          // It's a component instance - expand it
          const expandedComponents = expandComponentInstance(item)
          page.components.push(...expandedComponents)
        } else {
          // Simple string element like "Text: Welcome"
          const parsed = parseStringElement(item, undefined)
          if (parsed) {
            // Check if it's navigation that should be page-level
            if (parsed.type === 'navigation') {
              if (parsed.style === 'sidebar') {
                page.sidebar = parsed
              } else if (parsed.style === 'tabs') {
                page.tabs = parsed
              } else if (parsed.style === 'menu') {
                page.header = parsed
              }
            } else {
              page.components.push(parsed)
            }
          }
        }
      } else if (typeof item === 'object' && item !== null) {
        // Object with format { "Element: Label": value } or { "user can": "action" }
        const key = Object.keys(item)[0]
        const value = item[key]
        
        // Check if it's a "user can" requirement in object format
        if (key.toLowerCase() === 'user can') {
          const requirement = `user can ${value}`
          const component = generateComponentFromRequirement(requirement)
          if (component) {
            // Check if it's navigation
            if (component.type === 'navigation') {
              const nav = component as Navigation
              if (nav.style === 'sidebar') {
                page.sidebar = nav
              } else if (nav.style === 'tabs') {
                page.tabs = nav
              } else if (nav.style === 'menu') {
                page.header = nav
              }
            } else {
              page.components.push(component)
            }
          } else {
            // Check for complex requirements that expand to multiple components
            const expandedComponents = expandComplexRequirement(requirement)
            if (expandedComponents.length > 0) {
              page.components.push(...expandedComponents)
            }
          }
        } else {
          // Build the element string for regular components
          let elementStr = key
          if (Array.isArray(value)) {
            // Handle array values like Sidebar: [item1, item2]
            elementStr = `${key}: [${value.join(', ')}]`
          } else if (value !== null && value !== undefined && value !== true) {
            elementStr = `${key}: ${value}`
          }
          
          // console.log(`    Parsing element string: "${elementStr}"`)
          const parsed = parseStringElement(elementStr, undefined)
          if (parsed) {
            // console.log(`    Parsed successfully:`, parsed)
            
            // Check if it's navigation that should be page-level
            if (parsed.type === 'navigation') {
              if (parsed.style === 'sidebar') {
                page.sidebar = parsed
              } else if (parsed.style === 'tabs') {
                page.tabs = parsed
              } else if (parsed.style === 'menu') {
                page.header = parsed
              }
            } else {
              page.components.push(parsed)
            }
          } else {
            // console.log(`    Failed to parse`)
          }
        }
      }
    })
  }
  
  return page
}

function parseStringElement(str: string | any, parentContext?: string): Component | Navigation | null {
  // Ensure str is a string
  if (typeof str !== 'string') {
    if (typeof str === 'object' && str !== null) {
      // Convert object to string format
      const key = Object.keys(str)[0]
      const value = str[key]
      if (Array.isArray(value)) {
        str = `${key}: [${value.join(', ')}]`
      } else {
        str = `${key}: ${value}`
      }
    } else {
      return null
    }
  }
  
  // Parse each line to determine element type
  
  // Field pattern: "Field: Email (required)"
  const fieldMatch = str.match(/^Field:\s*(.+?)(\s*\((.+?)\))?$/i)
  if (fieldMatch) {
    const label = fieldMatch[1].trim()
    const modifiers = fieldMatch[3] || ''
    
    return {
      id: normalizeId(label),
      type: 'textInput',
      label,
      required: modifiers.includes('required'),
      placeholder: extractProperty(modifiers, 'placeholder')
    } as Component
  }
  
  // Button pattern: "Button: Sign In" or "Button: Sign In -> Dashboard"
  const buttonMatch = str.match(/^Button:\s*(.+)/i)
  if (buttonMatch) {
    const fullLabel = buttonMatch[1].trim()
    const navMatch = fullLabel.match(/(.+?)\s*->\s*(.+)/)
    
    if (navMatch) {
      // Button with navigation
      return {
        id: normalizeId(navMatch[1]),
        type: 'button',
        label: navMatch[1].trim(),
        action: `nav:${normalizeId(navMatch[2])}`,
        navigateTo: navMatch[2].trim()
      } as Component
    } else {
      // Regular button
      return {
        id: normalizeId(fullLabel),
        type: 'button',
        label: fullLabel,
        action: 'submit'
      } as Component
    }
  }
  
  // Dropdown pattern: "Dropdown: Country [USA, Canada, Mexico]"
  const dropdownMatch = str.match(/^Dropdown:\s*(.+?)\s*\[(.+?)\]/i)
  if (dropdownMatch) {
    const label = dropdownMatch[1].trim()
    const options = dropdownMatch[2].split(',').map((o: string) => o.trim())
    
    return {
      id: normalizeId(label),
      type: 'dropdown',
      label,
      options,
      default: options[0]
    } as Component
  }
  
  // Toggle pattern: "Toggle: Dark Mode (on)"
  const toggleMatch = str.match(/^Toggle:\s*(.+?)(\s*\((.+?)\))?$/i)
  if (toggleMatch) {
    const label = toggleMatch[1].trim()
    const state = toggleMatch[3] || 'off'
    
    return {
      id: normalizeId(label),
      type: 'toggle',
      label,
      default: state === 'on' || state === 'true'
    } as Component
  }
  
  // Display/Text pattern: "Text: Welcome to the app"
  const textMatch = str.match(/^(Text|Display|Show):\s*(.+)/i)
  if (textMatch) {
    const content = textMatch[2].trim()
    
    return {
      id: `display_${Math.random().toString(36).substr(2, 9)}`,
      type: 'display',
      content
    } as Component
  }
  
  // Sidebar pattern: "Sidebar: [Home, Settings, Profile]" or "Sidebar: ["Home","Settings"]"
  const sidebarMatch = str.match(/^Sidebar:\s*(.+)/i)
  if (sidebarMatch) {
    const itemsStr = sidebarMatch[1].trim()
    let items: { label: string; target: string }[] = []
    
    // Check if it's an array format
    if (itemsStr.startsWith('[')) {
      const cleanStr = itemsStr.slice(1, -1) // Remove brackets
      items = cleanStr.split(',').map((item: string) => {
        const clean = item.trim().replace(/^["']|["']$/g, '') // Remove quotes
        return {
          label: clean,
          target: normalizeId(clean)
        }
      })
    } else if (itemsStr.startsWith('["')) {
      // Handle JSON array format
      try {
        const parsed = JSON.parse(itemsStr)
        items = parsed.map((item: string) => ({
          label: item,
          target: normalizeId(item)
        }))
      } catch {
        // Fallback to simple parsing
        items = [{label: itemsStr, target: normalizeId(itemsStr)}]
      }
    }
    
    return {
      id: 'sidebar_nav',
      type: 'navigation',
      style: 'sidebar',
      items
    } as Navigation
  }
  
  // Tabs pattern: "Tabs: [Overview, Details, History]"
  const tabsMatch = str.match(/^Tabs:\s*\[(.+?)\]/i)
  if (tabsMatch) {
    const items = tabsMatch[1].split(',').map((item: string) => ({
      label: item.trim(),
      target: normalizeId(item.trim())
    }))
    
    return {
      id: 'tabs_nav',
      type: 'navigation',
      style: 'tabs',
      items
    } as Navigation
  }
  
  // Menu pattern: "Menu: [File, Edit, View]"
  const menuMatch = str.match(/^Menu:\s*\[(.+?)\]/i)
  if (menuMatch) {
    const items = menuMatch[1].split(',').map((item: string) => ({
      label: item.trim(),
      target: normalizeId(item.trim())
    }))
    
    return {
      id: 'menu_nav',
      type: 'navigation',
      style: 'menu',
      items
    } as Navigation
  }
  
  return null
}

// Process component definitions with parameters
function processComponentDefinitions(components: { [key: string]: any }) {
  for (const [name, definition] of Object.entries(components)) {
    // Parse component name and parameters
    // Format: "LoginForm(title, buttonText)" or just "LoginForm"
    const match = name.match(/^(\w+)(?:\((.*?)\))?$/)
    if (!match) continue
    
    const componentName = match[1]
    const params = match[2] ? match[2].split(',').map((p: string) => p.trim()) : []
    
    const componentDef: ComponentDefinition = {
      name: componentName,
      params,
      shows: definition.shows || [],
      userCan: definition['user can'] || definition.userCan || [],
      validates: definition.validates
    }
    
    componentRegistry.set(componentName, componentDef)
  }
}

// Expand component instance into actual components
function expandComponentInstance(instanceStr: string): Component[] {
  // Match component usage: ComponentName("arg1", "arg2") or ComponentName
  const match = instanceStr.match(/^(\w+)(?:\((.*?)\))?$/)
  if (!match) return []
  
  const componentName = match[1]
  const args = match[2] ? parseArguments(match[2]) : []
  
  const componentDef = componentRegistry.get(componentName)
  if (!componentDef) return []
  
  // Create parameter map
  const paramMap: { [key: string]: string } = {}
  componentDef.params.forEach((param, index) => {
    paramMap[param] = args[index] || ''
  })
  
  // Expand the component's shows into actual components
  const components: Component[] = []
  componentDef.shows.forEach((showItem: any) => {
    // Convert showItem to string format if it's an object
    let itemStr = ''
    
    if (typeof showItem === 'string') {
      itemStr = showItem
    } else if (typeof showItem === 'object' && showItem !== null) {
      // Handle object format like { "Field": "Email (required)" }
      const key = Object.keys(showItem)[0]
      const value = showItem[key]
      if (Array.isArray(value)) {
        itemStr = `${key}: [${value.join(', ')}]`
      } else {
        itemStr = `${key}: ${value}`
      }
    }
    
    // Replace parameters in the show item
    let expandedItem = itemStr
    for (const [param, value] of Object.entries(paramMap)) {
      expandedItem = expandedItem.replace(new RegExp(`\\{${param}\\}`, 'g'), value)
    }
    
    // Parse the expanded item as a regular element
    const parsed = parseStringElement(expandedItem, undefined)
    if (parsed && parsed.type !== 'navigation') {
      components.push(parsed as Component)
    }
  })
  
  return components
}

// Parse arguments from component call
function parseArguments(argsStr: string): string[] {
  const args: string[] = []
  let current = ''
  let inQuotes = false
  let quoteChar = ''
  
  for (let i = 0; i < argsStr.length; i++) {
    const char = argsStr[i]
    
    if ((char === '"' || char === "'") && (i === 0 || argsStr[i - 1] !== '\\')) {
      if (!inQuotes) {
        inQuotes = true
        quoteChar = char
      } else if (char === quoteChar) {
        inQuotes = false
        quoteChar = ''
      } else {
        current += char
      }
    } else if (char === ',' && !inQuotes) {
      args.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  
  if (current) {
    args.push(current.trim())
  }
  
  return args
}

function normalizeId(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '_')
    .replace(/^_+|_+$/g, '')
}

function extractProperty(str: string, prop: string): string | undefined {
  const regex = new RegExp(`${prop}:\\s*"([^"]+)"`, 'i')
  const match = str.match(regex)
  return match ? match[1] : undefined
}

function extractNavigateTo(str: string): string | undefined {
  const match = str.match(/->\s*(.+)$/)
  return match ? match[1].trim() : undefined
}

// Helper to validate the parsed spec
export function validateHierarchicalSpec(spec: PrototypeSpec): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  
  if (!spec.product?.name) {
    errors.push('Feature name is required')
  }
  
  if (!spec.pages || spec.pages.length === 0) {
    errors.push('At least one screen is required')
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}