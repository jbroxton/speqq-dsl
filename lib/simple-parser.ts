import * as yaml from 'js-yaml'
import { componentLibrary } from './component-library'

// Product Entity - First-class entity that defines namespace and constraints
export interface ProductEntity {
  name: string
  domain: string  // Required: video_platform, e_commerce, task_management, etc.
  owner?: string
  version?: string
  
  constraints?: {
    platforms?: string[]      // [Web, iOS, Android]
    compliance?: string[]     // [GDPR, COPPA, SOC2]
    performance?: Array<{
      metric: string
      condition: string       // "< 2s", "<= 100ms", etc.
    }>
  }
  
  entities?: Record<string, {
    types: string[]          // Valid subtypes
    attributes: string[]     // Properties
  }>
  
  components?: string[]      // Available UI components
}

// User Entity - First-class entity that defines user types and permissions
export interface UserEntity {
  name: string               // e.g., "Admin", "Customer", "Guest"
  description?: string
  
  permissions?: string[]     // What this user can do
  
  attributes?: Record<string, {
    type: string            // string, number, boolean, date
    required?: boolean
    default?: any
  }>
  
  constraints?: {
    canAccess?: string[]    // Features/screens they can access
    cannotAccess?: string[] // Features/screens they cannot access
    dataAccess?: string     // "own", "team", "all"
  }
}

// Feature (PRD) Entity with comprehensive structure
export interface FeatureEntity {
  productRef: string         // References Product by name
  name: string
  domain?: string
  version?: string
  user?: string             // Primary user for this feature
  
  about?: string
  problem?: string
  definitions?: Array<{
    term: string
    definition: string
  }>
  solution?: string
  
  userJourneys?: Array<{
    name: string
    user: string
    goal?: string
    steps: string[]
    requirements?: string[]  // Requirements are now inside each journey
  }>
  
  requirements?: {
    functional?: string[]
    nonFunctional?: {
      performance?: string
      security?: string
      accessibility?: string
    }
  }
}

// Types for our DSL structure
export interface SimplePRD {
  product?: ProductEntity    // Full Product entity definition
  productRef?: string        // OR just a reference to a Product
  user?: UserEntity          // Full User entity definition
  userRef?: string           // OR just a reference to a User
  feature?: FeatureEntity
  journey?: {
    name: string
    description?: string
    userTypes?: string[]     // Can reference User entities by name
    goal?: string
  }
  requirements?: {
    functional?: string[]
  }
  components?: Array<{
    name: string
    type: 'page' | 'form' | 'button' | 'list' | 'input' | 'dropdown' | 'generic'
    contains?: string[]
  }>
}

// Parse requirement using component library
function parseRequirement(req: string): { 
  actor?: string
  action?: string
  component?: string
  container?: string  // the page/location component
  using?: string[]
  isValid?: boolean
  validationErrors?: string[]
} {
  const parsed = componentLibrary.parseRequirement(req)
  
  if (parsed.component || parsed.page) {
    const errors: string[] = []
    
    // Validate component exists in library
    if (parsed.component && !componentLibrary.isValidComponent(parsed.component) && 
        !componentLibrary.isValidElement(parsed.component)) {
      errors.push(`Unknown component: ${parsed.component}`)
    }
    
    // Validate page exists
    if (parsed.page && !componentLibrary.isValidPage(parsed.page)) {
      errors.push(`Unknown page: ${parsed.page}`)
    }
    
    return {
      actor: parsed.actor,
      action: parsed.action,
      component: parsed.component,
      container: parsed.page,
      using: parsed.using,
      isValid: errors.length === 0,
      validationErrors: errors.length > 0 ? errors : undefined
    }
  }
  
  // Fallback to simple pattern matching
  const pattern = /(\w+)\s+can\s+(\w+)\s+(?:with|using)\s+(\w+)\s+(?:on|in)\s+(\w+)/i
  const match = req.match(pattern)
  
  if (match) {
    return {
      actor: match[1],
      action: match[2],
      component: match[3],
      container: match[4],
      isValid: true
    }
  }
  
  return {}
}

// Determine component type from its name
function inferComponentType(name: string): 'page' | 'form' | 'button' | 'list' | 'input' | 'dropdown' | 'generic' {
  const lowerName = name.toLowerCase()
  
  // Pages/Screens
  if (lowerName.includes('page') || lowerName.includes('screen') || lowerName.includes('view')) return 'page'
  
  // UI Elements
  if (lowerName.includes('form')) return 'form'
  if (lowerName.includes('button') || lowerName.includes('btn')) return 'button'
  if (lowerName.includes('list') || lowerName.includes('table')) return 'list'
  if (lowerName.includes('input') || lowerName.includes('field')) return 'input'
  if (lowerName.includes('dropdown') || lowerName.includes('select')) return 'dropdown'
  
  return 'generic'
}

// Parse Product and Feature
export function parseSimplePRD(content: string): SimplePRD {
  try {
    // Parse YAML
    const doc = yaml.load(content) as any
    
    const result: SimplePRD = {}
    
    // Parse Product - check if it's a full entity definition or just a reference
    if (doc.Product) {
      const productValue = doc.Product
      
      if (typeof productValue === 'string') {
        // Check if this is a Product definition with other Capital Case fields
        if (doc.Domain || doc.Version || doc.Entities || doc.Components) {
          // This is a Product definition with Capital Case fields:
          // Product: YouTube
          // Domain: video_platform
          // Version: 1.0
          result.product = {
            name: productValue,
            domain: doc.Domain || 'general',
            owner: doc.Owner,
            version: doc.Version,
            constraints: doc.Constraints,
            entities: doc.Entities,
            components: doc.Components
          }
        } else {
          // Simple reference to a Product: "Product: YouTube" (in a Feature file)
          result.productRef = productValue
        }
      } else if (typeof productValue === 'object') {
        // Full Product entity definition with nested structure (Capital Case)
        result.product = {
          name: productValue.Name || 'Untitled Product',
          domain: productValue.Domain || 'general',
          owner: productValue.Owner,
          version: productValue.Version,
          constraints: productValue.Constraints,
          entities: productValue.Entities,
          components: productValue.Components
        }
      }
    }
    
    // Parse User - Capital Case (similar to Product)
    if (doc.User) {
      const userValue = doc.User
      
      if (typeof userValue === 'string') {
        // Check if this is a User definition with other Capital Case fields
        if (doc.Description || doc.Permissions || doc.Attributes || doc.Constraints) {
          // This is a User definition:
          // User: Admin
          // Description: System administrator
          // Permissions: [create, read, update, delete]
          result.user = {
            name: userValue,
            description: doc.Description,
            permissions: doc.Permissions,
            attributes: doc.Attributes,
            constraints: doc.Constraints
          }
        } else {
          // Simple reference to a User: "User: Admin" (in a Feature file)
          result.userRef = userValue
        }
      } else if (typeof userValue === 'object') {
        // Full User entity definition with nested structure (Capital Case)
        result.user = {
          name: userValue.Name || 'Untitled User',
          description: userValue.Description,
          permissions: userValue.Permissions,
          attributes: userValue.Attributes,
          constraints: userValue.Constraints
        }
      }
    }
    
    // Parse Feature (PRD) with comprehensive structure - Capital Case
    if (doc.Feature) {
      const featureName = doc.Feature || 'Untitled Feature'
      result.feature = {
        productRef: result.productRef || result.product?.name || '',
        name: featureName,
        domain: doc.Domain,
        version: doc.Version,
        user: doc.User,
        about: doc.About,
        problem: doc.Problem,
        solution: doc.Solution,
        definitions: doc.Definitions,
        userJourneys: doc['User Journeys']?.map((journey: any) => ({
          name: journey.Name || journey.name || 'Unnamed Journey',
          user: journey.User || journey.user || doc.User || 'User',
          goal: journey.Goal || journey.goal,
          steps: journey.Steps || journey.steps || [],
          requirements: journey.Requirements || journey.requirements || []
        })),
        requirements: doc.Requirements ? {
          functional: doc.Requirements.Functional || doc.Requirements.functional || []
        } : undefined
      }
    }
    
    // Parse Journey
    if (doc.Journey || doc.journey) {
      const journeyData = doc.Journey || doc.journey
      
      if (typeof journeyData === 'string') {
        // Simple format: Journey: Login
        result.journey = {
          name: journeyData,
          description: '',
          userTypes: [],
          goal: ''
        }
      } else if (Array.isArray(journeyData)) {
        // Array format with dashes
        result.journey = {
          name: '',
          description: '',
          userTypes: [],
          goal: ''
        }
        
        journeyData.forEach((item: any) => {
          if (typeof item === 'object') {
            // Each item is a key-value pair
            const key = Object.keys(item)[0]
            const value = item[key]
            
            if (key === 'Name' || key === 'name') {
              result.journey!.name = value
            } else if (key === 'Description' || key === 'description') {
              result.journey!.description = value
            } else if (key === 'Goal' || key === 'goal') {
              result.journey!.goal = value
            } else if (key === 'User Type' || key === 'User Types' || key === 'userType' || key === 'userTypes') {
              // Parse User Types
              if (typeof value === 'string') {
                result.journey!.userTypes = value.split(',').map((u: string) => u.trim())
              } else if (Array.isArray(value)) {
                result.journey!.userTypes = value
              }
            }
          }
        })
      } else if (typeof journeyData === 'object') {
        // Object format (old style, keep for compatibility)
        result.journey = {
          name: journeyData.Name || journeyData.name || 'Unnamed Journey',
          description: journeyData.Description || journeyData.description || '',
          userTypes: [],
          goal: journeyData.Goal || journeyData.goal || ''
        }
        
        // Parse User Types (can be string or array)
        const userTypeData = journeyData['User Type'] || journeyData['User Types'] || 
                            journeyData.userType || journeyData.userTypes
        
        if (userTypeData) {
          if (typeof userTypeData === 'string') {
            // Split by comma if multiple user types in string
            result.journey.userTypes = userTypeData.split(',').map((u: string) => u.trim())
          } else if (Array.isArray(userTypeData)) {
            result.journey.userTypes = userTypeData
          }
        }
      }
    }
    
    // Parse Requirements (top-level, outside of Feature)
    if (doc.Requirements) {
      result.requirements = {
        functional: doc.Requirements.Functional || doc.Requirements.functional || []
      }
    }
    
    return result
  } catch (error: any) {
    throw new Error(`Failed to parse PRD: ${error.message}`)
  }
}