import { componentLibrary } from './component-library'

// Interface for prototype spec
export interface PrototypeSpec {
  version: number
  product: {
    id: string
    name: string
    description: string
  }
  pages: Array<{
    id: string
    title: string
    layout: string
    components: Array<{
      id: string
      type: string
      label?: string
      content?: string
      style?: string
      placeholder?: string
      action?: string
      navigateTo?: string
    }>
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

export function buildPrototypeFromFeature(parsed: any): PrototypeSpec {
  const spec: PrototypeSpec = {
    version: 1,
    product: {
      id: parsed.productRef || parsed.product?.name || 'product',
      name: parsed.feature?.name || 'Feature',
      description: parsed.feature?.about || ''
    },
    pages: [],
    requirements: parsed.feature?.requirements
  }

  // Extract pages from user journeys
  const pageMap = new Map<string, any>()
  const navigationMap = new Map<string, string[]>() // from -> [to pages]
  const pageOrder: string[] = [] // Track order of page visits for back button context
  const buttonNavigationMap = new Map<string, string>() // button label -> target page
  
  if (parsed.feature?.userJourneys) {
    parsed.feature.userJourneys.forEach((journey: any) => {
      let currentPage: string | null = null
      
      journey.steps?.forEach((step: string, stepIndex: number) => {
        // Look for page navigation patterns - support many variations
        const navMatch = step.match(/(?:navigates?\s+to|goes?\s+to|opens?|visits?|lands?\s+on|arrives?\s+at|redirects?\s+to)\s+(\w+)/i)
        
        // Look for back navigation patterns
        const backMatch = step.match(/(?:clicks?\s+Back\s+button|returns?\s+to\s+previous\s+page|navigates?\s+back\s+to\s+(\w+)|goes?\s+back|returns?\s+to\s+(\w+))/i)
        
        // Look for system showing pages
        const systemShowsMatch = step.match(/System\s+shows?\s+(\w+)/i)
        // Improved button matching to handle multi-word button names
        const clickMatch = step.match(/clicks?\s+(?:on\s+)?(?:the\s+)?([\w\s]+?)(?:\s+button)?$/i) ||
                          step.match(/clicks?\s+(?:on\s+)?(?:the\s+)?(\w+)(?:\s+button)?/i)
        const tapMatch = step.match(/taps?\s+(?:on\s+)?(?:the\s+)?([\w\s]+?)(?:\s+button)?$/i) ||
                        step.match(/taps?\s+(?:on\s+)?(?:the\s+)?(\w+)(?:\s+button)?/i)
        const pressMatch = step.match(/press(?:es)?\s+(?:on\s+)?(?:the\s+)?([\w\s]+?)(?:\s+button)?$/i) ||
                          step.match(/press(?:es)?\s+(?:on\s+)?(?:the\s+)?(\w+)(?:\s+button)?/i)
        
        if (backMatch) {
          // Handle back navigation
          const specificPage = backMatch[1] || backMatch[2]
          if (specificPage) {
            // User returns to specific page
            currentPage = specificPage
          } else if (currentPage) {
            // Generic back button - ensure current page has back button
            const page = pageMap.get(currentPage)
            if (page && !page.components.find((c: any) => c.id === 'back_button')) {
              // Back button will be added automatically later
            }
          }
        } else if (navMatch) {
          const pageName = navMatch[1]
          if (!pageMap.has(pageName)) {
            pageMap.set(pageName, {
              id: pageName.toLowerCase().replace(/page$/i, '_page'),
              title: pageName,
              layout: 'single',
              components: []
            })
          }
          
          // Track navigation flow
          if (currentPage && currentPage !== pageName) {
            if (!navigationMap.has(currentPage)) {
              navigationMap.set(currentPage, [])
            }
            const targets = navigationMap.get(currentPage)!
            if (!targets.includes(pageName)) {
              targets.push(pageName)
            }
          }
          
          // Track page order for back button context
          if (!pageOrder.includes(pageName)) {
            pageOrder.push(pageName)
          }
          
          currentPage = pageName
        } else if (systemShowsMatch) {
          const pageName = systemShowsMatch[1]
          if (!pageMap.has(pageName)) {
            pageMap.set(pageName, {
              id: pageName.toLowerCase().replace(/page$/i, '_page'),
              title: pageName,
              layout: 'single',
              components: []
            })
          }
          
          // Track page order
          if (!pageOrder.includes(pageName)) {
            pageOrder.push(pageName)
          }
          
          currentPage = pageName
        }
        
        // Extract UI actions from steps
        if (currentPage && (clickMatch || tapMatch || pressMatch)) {
          let buttonText = (clickMatch || tapMatch || pressMatch)![1].trim()
          // Normalize verbose phrases to canonical labels for consistency
          if (/\bsubmit\b/i.test(buttonText)) buttonText = 'Submit'
          const page = pageMap.get(currentPage)
          if (page && !page.components.find((c: any) => c.label === buttonText)) {
            const buttonId = `btn_${buttonText.toLowerCase().replace(/\s+/g, '_')}`
            
            // Look ahead to find next page navigation
            let nextPage: string | null = null
            for (let i = stepIndex + 1; i < journey.steps.length; i++) {
              const nextStep = journey.steps[i]
              const nextNavMatch = nextStep.match(/(?:navigates?\s+to|goes?\s+to|opens?|visits?|lands?\s+on|arrives?\s+at|redirects?\s+to)\s+(\w+)/i)
              const nextRedirectMatch = nextStep.match(/System\s+redirects?\s+to\s+(\w+)/i)
              const nextShowsMatch = nextStep.match(/System\s+shows?\s+(\w+)/i)
              
              if (nextNavMatch || nextRedirectMatch || nextShowsMatch) {
                nextPage = (nextNavMatch || nextRedirectMatch || nextShowsMatch)![1]
                break
              }
            }
            
            // Determine button action and navigation based on context
            let action = 'nav:next'
            let navigateTo = undefined
            
            if (buttonText.toLowerCase() === 'save' || buttonText.toLowerCase().includes('save')) {
              action = 'save'
              if (nextPage) {
                navigateTo = nextPage.toLowerCase().replace(/page$/i, '_page')
                buttonNavigationMap.set(buttonText, nextPage)
              }
            } else if (buttonText.toLowerCase().includes('submit')) {
              action = 'submit'
              if (nextPage) {
                navigateTo = nextPage.toLowerCase().replace(/page$/i, '_page')
                buttonNavigationMap.set(buttonText, nextPage)
              }
            } else if (buttonText.toLowerCase().includes('add') && nextPage) {
              navigateTo = nextPage.toLowerCase().replace(/page$/i, '_page')
              buttonNavigationMap.set(buttonText, nextPage)
            } else if (nextPage) {
              navigateTo = nextPage.toLowerCase().replace(/page$/i, '_page')
              buttonNavigationMap.set(buttonText, nextPage)
            }
            
            page.components.push({
              id: buttonId,
              type: 'button',
              label: buttonText,
              action,
              ...(navigateTo && { navigateTo })
            })
          }
        }
        
        // Look for form filling
        if (currentPage) {
          // More sophisticated patterns for form fields
          const fillPatterns = [
            /(?:fills?\s+in?|enters?|types?)\s+(?:the\s+)?(\w+)\s+(\w+)/i,  // "enters meeting title"
            /(?:fills?\s+in?|enters?|types?)\s+(?:the\s+)?(\w+)/i,            // "enters title"
            /(?:selects?|picks?|chooses?)\s+(?:a\s+)?(\w+)/i,                 // "selects date"
            /(?:adds?|includes?)\s+(?:the\s+)?(\w+)/i,                        // "adds attendees"
            /(?:uploads?|attaches?)\s+(?:a\s+)?(\w+)(?:\s+(\w+))?/i          // "uploads receipt photo"
          ]
          
          let matched = false
          for (const pattern of fillPatterns) {
            const match = step.match(pattern)
            if (match && !matched) {
              const page = pageMap.get(currentPage)
              if (page) {
                // For "enters meeting title", use the second word (title)
                // For "enters title", use the first word (title)
                const fieldName = match[2] || match[1]
                if (fieldName) {
                  const fieldNameLower = fieldName.toLowerCase()
                  // Skip generic words
                  if (!['the', 'a', 'an'].includes(fieldNameLower)) {
                    // Add form fields based on context
                    const fieldId = `${fieldNameLower}_input`
                    if (!page.components.find((c: any) => c.id === fieldId)) {
                      // Determine field type based on context
                      let fieldType = 'textInput'
                      if (fieldNameLower.includes('photo') || 
                          fieldNameLower.includes('receipt') || 
                          fieldNameLower.includes('image') ||
                          fieldNameLower.includes('file')) {
                        fieldType = 'file'
                      }
                      
                      page.components.push({
                        id: fieldId,
                        type: fieldType,
                        label: fieldName.charAt(0).toUpperCase() + fieldName.slice(1),
                        placeholder: fieldType === 'file' ? `Upload ${fieldNameLower}` : `Enter ${fieldNameLower}`
                      })
                      matched = true
                    }
                  }
                }
              }
              break
            }
          }
        }
        
        // Look for seeing/viewing lists
        if (currentPage && (step.includes('sees') || step.includes('views'))) {
          const listMatch = step.match(/(?:sees?|views?)\s+(?:a\s+)?list\s+of\s+(\w+)/i)
          if (listMatch) {
            const page = pageMap.get(currentPage)
            if (page && !page.components.find((c: any) => c.id === 'list_display')) {
              page.components.push({
                id: 'list_display',
                type: 'display',
                content: `List of ${listMatch[1]} will be displayed here`,
                style: 'text'
              })
            }
          }
        }
      })
    })
  }

  // Parse requirements to add components to pages
  if (parsed.requirements?.functional || parsed.feature?.requirements?.functional) {
    const requirements = parsed.requirements?.functional || parsed.feature?.requirements?.functional || []
    requirements.forEach((req: string) => {
      const reqParsed = componentLibrary.parseRequirement(req)
      
      // Also try simpler patterns for "User can X"
      const simpleMatch = req.match(/User\s+can\s+(\w+)\s+(?:notes?|items?|records?)?/i)
      const createMatch = req.match(/User\s+can\s+(?:create|add|make)\s+(\w+)?/i)
      const viewMatch = req.match(/User\s+can\s+(?:view|see|list)\s+(\w+)?/i)
      const searchMatch = req.match(/User\s+can\s+search\s+(\w+)?/i)
      const deleteMatch = req.match(/User\s+can\s+(?:delete|remove|cancel)\s+(\w+)?/i)
      const backMatch = req.match(/(?:User\s+can\s+navigate\s+back|System\s+shall\s+show\s+back\s+button)/i)
      
      if (reqParsed.page) {
        let page = pageMap.get(reqParsed.page)
        if (!page) {
          // Create page if it doesn't exist
          const pageId = reqParsed.page.toLowerCase()
          page = {
            id: pageId.endsWith('page') ? pageId.replace(/page$/i, '_page') : pageId + '_page',
            title: reqParsed.page,
            layout: 'single',
            components: []
          }
          pageMap.set(reqParsed.page, page)
        }
        
        // Only add components if both page and component are specified
        if (reqParsed.component) {
        
        // Add components based on component library definitions
        const componentDef = componentLibrary.getComponent(reqParsed.component)
        if (componentDef) {
          if (componentDef.contains) {
            componentDef.contains.forEach(element => {
              const elementDef = componentLibrary.getElement(element.element)
              if (elementDef) {
                const elementType = elementDef.type.toLowerCase()
                // Map component library types to prototype types
                let prototypeType = elementType
                if (elementType === 'input') {
                  prototypeType = 'input'
                } else if (elementType === 'button') {
                  prototypeType = 'button'
                }
                
                // Build component based on element type
                if (element.element === 'EmailInput') {
                  page.components.push({
                    id: 'email_input',
                    type: 'input',
                    label: 'Enter email',
                    placeholder: elementDef.props?.defaults?.placeholder || 'Enter email',
                    inputType: 'email'
                  })
                } else if (element.element === 'PasswordInput') {
                  page.components.push({
                    id: 'password_input',
                    type: 'input',
                    label: 'Enter password',
                    placeholder: elementDef.props?.defaults?.placeholder || 'Enter password',
                    inputType: 'password'
                  })
                } else if (element.element === 'SubmitButton') {
                  page.components.push({
                    id: 'submit_button',
                    type: 'button',
                    label: elementDef.props?.defaults?.text || 'Submit',
                    action: 'submit'
                  })
                } else {
                  // Generic handling
                  page.components.push({
                    id: element.element.toLowerCase().replace(/[^a-z0-9]/g, '_'),
                    type: prototypeType,
                    label: elementDef.props?.defaults?.placeholder || elementDef.props?.defaults?.text || element.element,
                    ...elementDef.props?.defaults
                  })
                }
              }
            })
          }
        } else {
          // Handle unknown components generically
          if (reqParsed.component.includes('Form')) {
            // Add generic form fields
            page.components.push(
              { id: 'field1', type: 'textInput', label: 'Field 1', placeholder: 'Enter value' },
              { id: 'submit', type: 'button', label: 'Submit', action: 'submit' }
            )
          } else if (reqParsed.component.includes('List')) {
            page.components.push({
              id: 'list',
              type: 'display',
              content: `${reqParsed.component} will appear here`,
              style: 'text'
            })
          }
        }
        }
      }
      
      // Always check simple patterns even if we have a parsed requirement
      if (createMatch || viewMatch || searchMatch || deleteMatch || (simpleMatch && !reqParsed.page)) {
        // Handle simple "User can X" patterns
        // Use the page from requirement if specified, otherwise use first page or create main
        let targetPage = reqParsed.page ? pageMap.get(reqParsed.page) : null
        if (!targetPage) {
          targetPage = pageMap.size > 0 ? Array.from(pageMap.values())[0] : null
        }
        if (!targetPage) {
          // Check if this is an empty pageMap - then use the same page title
          const pageTitle = pageMap.size === 0 && spec.pages.length === 0 ? 'Main Page' : 'Main Page'
          targetPage = {
            id: 'main_page',
            title: pageTitle,
            layout: 'single',
            components: []
          }
          pageMap.set(pageTitle, targetPage)
        }
        
        if (createMatch || (simpleMatch && ['create', 'add', 'make'].includes(simpleMatch[1].toLowerCase()))) {
          if (!targetPage.components.find((c: any) => c.id === 'create_button')) {
            targetPage.components.push({
              id: 'create_button',
              type: 'button',
              label: 'Create New',
              action: 'nav:create'
            })
          }
        }
        
        if (viewMatch || (simpleMatch && ['view', 'see', 'list'].includes(simpleMatch[1].toLowerCase()))) {
          if (!targetPage.components.find((c: any) => c.id === 'list_display')) {
            targetPage.components.push({
              id: 'list_display',
              type: 'display',
              content: 'Items will be displayed here',
              style: 'text'
            })
          }
        }
        
        if (searchMatch) {
          if (!targetPage.components.find((c: any) => c.id === 'search_input')) {
            targetPage.components.push({
              id: 'search_input',
              type: 'textInput',
              label: 'Search',
              placeholder: 'Search...'
            })
          }
        }
        
        if (deleteMatch) {
          if (!targetPage.components.find((c: any) => c.id === 'delete_button')) {
            targetPage.components.push({
              id: 'delete_button',
              type: 'button',
              label: 'Delete',
              action: 'delete'
            })
          }
        }
        
        if (backMatch && reqParsed.page) {
          // Explicit back button requirement for a specific page
          let page = pageMap.get(reqParsed.page)
          if (page && !page.components.find((c: any) => c.id === 'back_button')) {
            // Back button will be added automatically later
          }
        }
      }
    })
  }

  // Add navigation between pages based on navigation map
  navigationMap.forEach((targets, source) => {
    const sourcePage = pageMap.get(source)
    if (sourcePage) {
      targets.forEach(target => {
        const targetId = target.toLowerCase().replace(/page$/i, '_page')
        const existingButton = sourcePage.components.find((c: any) => 
          c.type === 'button' && c.navigateTo === targetId
        )
        if (!existingButton) {
          sourcePage.components.push({
            id: `nav_to_${target.toLowerCase()}`,
            type: 'button',
            label: `Go to ${target}`,
            action: `nav:${target.toLowerCase()}`,
            navigateTo: targetId
          })
        } else if (existingButton.label !== `Go to ${target}`) {
          // Add an additional explicit navigation button without altering existing labels
          sourcePage.components.push({
            id: `nav_to_${target.toLowerCase()}_extra`,
            type: 'button',
            label: `Go to ${target}`,
            action: `nav:${target.toLowerCase()}`,
            navigateTo: targetId
          })
        }
      })
    }
  })

  spec.pages = Array.from(pageMap.values())
  
  // If no pages were created, add a default
  if (spec.pages.length === 0) {
    spec.pages.push({
      id: 'main_page',
      title: 'Main Page',
      layout: 'single',
      components: [
        { id: 'title', type: 'display', content: parsed.feature?.name || 'Feature', style: 'heading' },
        { id: 'desc', type: 'display', content: parsed.feature?.about || 'No description', style: 'text' }
      ]
    })
  }
  
  // Add back buttons to all pages except the first one
  // First determine the entry page (first page in page order or first page in spec)
  const entryPageId = pageOrder.length > 0 ? 
    pageOrder[0].toLowerCase().replace(/page$/i, '_page') : 
    spec.pages[0]?.id
  
  spec.pages.forEach(page => {
    // Add back button to all pages except the entry page
    if (page.id !== entryPageId && !page.components.find((c: any) => c.id === 'back_button')) {
      // Add back button at the beginning of the components array
      page.components.unshift({
        id: 'back_button',
        type: 'button',
        label: '← Back',
        action: 'nav:back'
      })
    }
  })

  return spec
}
