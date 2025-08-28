import * as yaml from 'js-yaml'

// Types for our DSL structure
export interface SimplePRD {
  product?: {
    name: string
    description?: string
  }
  feature?: {
    name: string
    description?: string
  }
  journey?: {
    name: string
    description?: string
    userTypes?: string[]  // Array of user component names
    goal?: string
  }
  requirements?: {
    functional?: string[]
  }
  // Extracted components from requirements (all are components, just different types)
  components?: Array<{
    name: string
    type: 'page' | 'form' | 'button' | 'list' | 'input' | 'dropdown' | 'generic'
    contains?: string[] // what components are inside this one
  }>
}

// Parse requirement pattern: <Actor> can <action> [with|using] <component> [on|in] <component>
function parseRequirement(req: string): { 
  actor?: string
  action?: string
  component?: string
  container?: string  // the page/location component
} {
  // Match pattern: Actor can action with/using Component on/in Component
  const pattern = /(\w+)\s+can\s+(\w+)\s+(?:with|using)\s+(\w+)\s+(?:on|in)\s+(\w+)/i
  const match = req.match(pattern)
  
  if (match) {
    return {
      actor: match[1],
      action: match[2],
      component: match[3],
      container: match[4]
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
    
    // Parse Product (the overall app/system)
    if (doc.Product || doc.product) {
      result.product = {
        name: doc.Product || doc.product || 'Untitled Product'
      }
    }
    
    // Parse Feature (specific feature within the product)
    if (doc.Feature || doc.feature) {
      result.feature = {
        name: doc.Feature || doc.feature || 'Untitled Feature'
      }
    }
    
    // Parse descriptions
    if (doc.Description || doc.description) {
      // If we have a feature, attach description to feature
      // Otherwise attach to product
      if (result.feature) {
        result.feature.description = doc.Description || doc.description
      } else if (result.product) {
        result.product.description = doc.Description || doc.description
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
    
    return result
  } catch (error: any) {
    throw new Error(`Failed to parse PRD: ${error.message}`)
  }
}