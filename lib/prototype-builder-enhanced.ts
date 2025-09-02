import { componentLibrary } from './component-library'
import { PrototypeSpec } from './prototype-builder'

interface StepContext {
  currentPage: string | null
  previousPage: string | null
  nextPage: string | null
  buttonToPageMap: Map<string, string>
}

export function buildPrototypeFromFeatureEnhanced(parsed: any): PrototypeSpec {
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

  // Extract pages from user journeys with enhanced context tracking
  const pageMap = new Map<string, any>()
  const navigationMap = new Map<string, string[]>() // from -> [to pages]
  const pageOrder: string[] = [] // Track order of page visits for back button context
  const buttonNavigationMap = new Map<string, string>() // button label -> target page
  
  if (parsed.feature?.userJourneys) {
    parsed.feature.userJourneys.forEach((journey: any) => {
      const stepContexts: StepContext[] = []
      
      // First pass: identify all pages and their sequence
      journey.steps?.forEach((step: string, index: number) => {
        const navMatch = step.match(/(?:navigates?\s+to|goes?\s+to|opens?|visits?|lands?\s+on|arrives?\s+at)\s+(\w+)/i)
        const systemRedirectMatch = step.match(/System\s+redirects?\s+to\s+(\w+)/i)
        const systemShowsMatch = step.match(/System\s+shows?\s+(\w+)/i)
        
        if (navMatch || systemRedirectMatch || systemShowsMatch) {
          const pageName = (navMatch || systemRedirectMatch || systemShowsMatch)![1]
          
          if (!pageMap.has(pageName)) {
            pageMap.set(pageName, {
              id: pageName.toLowerCase().replace(/page$/i, '_page'),
              title: pageName,
              layout: 'single',
              components: []
            })
          }
          
          if (!pageOrder.includes(pageName)) {
            pageOrder.push(pageName)
          }
        }
      })
      
      // Second pass: process steps with full context
      let currentPage: string | null = null
      let previousStepPage: string | null = null
      
      journey.steps?.forEach((step: string, stepIndex: number) => {
        const context: StepContext = {
          currentPage,
          previousPage: previousStepPage,
          nextPage: null,
          buttonToPageMap: new Map()
        }
        
        // Look ahead to find next page
        for (let i = stepIndex + 1; i < journey.steps.length; i++) {
          const nextStep = journey.steps[i]
          const nextNavMatch = nextStep.match(/(?:navigates?\s+to|goes?\s+to|opens?|visits?|lands?\s+on|arrives?\s+at)\s+(\w+)/i)
          const nextRedirectMatch = nextStep.match(/System\s+redirects?\s+to\s+(\w+)/i)
          const nextShowsMatch = nextStep.match(/System\s+shows?\s+(\w+)/i)
          
          if (nextNavMatch || nextRedirectMatch || nextShowsMatch) {
            context.nextPage = (nextNavMatch || nextRedirectMatch || nextShowsMatch)![1]
            break
          }
        }
        
        // Handle navigation
        const navMatch = step.match(/(?:navigates?\s+to|goes?\s+to|opens?|visits?|lands?\s+on|arrives?\s+at)\s+(\w+)/i)
        const systemRedirectMatch = step.match(/System\s+redirects?\s+to\s+(\w+)/i)
        const systemShowsMatch = step.match(/System\s+shows?\s+(\w+)/i)
        
        if (navMatch || systemRedirectMatch || systemShowsMatch) {
          previousStepPage = currentPage
          currentPage = (navMatch || systemRedirectMatch || systemShowsMatch)![1]
          context.currentPage = currentPage
          
          // Track navigation flow
          if (previousStepPage && currentPage !== previousStepPage) {
            if (!navigationMap.has(previousStepPage)) {
              navigationMap.set(previousStepPage, [])
            }
            const targets = navigationMap.get(previousStepPage)!
            if (!targets.includes(currentPage)) {
              targets.push(currentPage)
            }
          }
        }
        
        // Handle button clicks with context
        const clickMatch = step.match(/clicks?\s+(?:on\s+)?(?:the\s+)?([\w\s]+?)(?:\s+button)?$/i) ||
                         step.match(/clicks?\s+(?:on\s+)?(?:the\s+)?(\w+)(?:\s+button)?/i)
        
        if (currentPage && clickMatch) {
          const buttonText = clickMatch[1].trim()
          const page = pageMap.get(currentPage)
          
          if (page && !page.components.find((c: any) => c.label === buttonText)) {
            const buttonId = `btn_${buttonText.toLowerCase().replace(/\s+/g, '_')}`
            
            // Determine button action based on context and button text
            let action = 'nav:next'
            let navigateTo = undefined
            
            // Special handling for specific button types
            if (buttonText.toLowerCase() === 'save') {
              // Save button should redirect to the next page in flow
              if (context.nextPage) {
                action = 'save'
                navigateTo = context.nextPage.toLowerCase().replace(/page$/i, '_page')
                buttonNavigationMap.set(buttonText, context.nextPage)
              }
            } else if (buttonText.toLowerCase().includes('submit')) {
              action = 'submit'
              if (context.nextPage) {
                navigateTo = context.nextPage.toLowerCase().replace(/page$/i, '_page')
                buttonNavigationMap.set(buttonText, context.nextPage)
              }
            } else if (buttonText.toLowerCase().includes('add') && context.nextPage) {
              // Add buttons usually navigate to a form page
              navigateTo = context.nextPage.toLowerCase().replace(/page$/i, '_page')
              buttonNavigationMap.set(buttonText, context.nextPage)
            } else if (context.nextPage) {
              // Generic button that leads to navigation
              navigateTo = context.nextPage.toLowerCase().replace(/page$/i, '_page')
              buttonNavigationMap.set(buttonText, context.nextPage)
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
        
        // Handle form inputs
        if (currentPage) {
          const fillPatterns = [
            /(?:fills?\s+in?|enters?|types?)\s+(?:the\s+)?(\w+)\s+(\w+)/i,
            /(?:fills?\s+in?|enters?|types?)\s+(?:the\s+)?(\w+)/i,
            /(?:selects?|picks?|chooses?)\s+(?:a\s+)?(\w+)/i,
            /(?:uploads?|attaches?)\s+(?:a\s+)?(\w+)/i
          ]
          
          for (const pattern of fillPatterns) {
            const match = step.match(pattern)
            if (match) {
              const page = pageMap.get(currentPage)
              if (page) {
                const fieldName = match[2] || match[1]
                if (fieldName && !['the', 'a', 'an'].includes(fieldName.toLowerCase())) {
                  const fieldId = `${fieldName.toLowerCase()}_input`
                  if (!page.components.find((c: any) => c.id === fieldId)) {
                    const fieldType = fieldName.toLowerCase().includes('photo') || 
                                    fieldName.toLowerCase().includes('receipt') ? 'file' : 'textInput'
                    
                    page.components.push({
                      id: fieldId,
                      type: fieldType,
                      label: fieldName.charAt(0).toUpperCase() + fieldName.slice(1),
                      placeholder: `Enter ${fieldName.toLowerCase()}`
                    })
                  }
                }
              }
              break
            }
          }
        }
        
        // Handle lists and displays
        if (currentPage && (step.includes('sees') || step.includes('views'))) {
          const listMatch = step.match(/(?:sees?|views?)\s+(?:a\s+)?(?:list\s+of\s+)?(\w+)/i)
          if (listMatch) {
            const page = pageMap.get(currentPage)
            if (page && !page.components.find((c: any) => c.id === 'list_display')) {
              page.components.push({
                id: 'list_display',
                type: 'display',
                content: `${listMatch[1]} will be displayed here`,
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
      
      if (reqParsed.page) {
        let page = pageMap.get(reqParsed.page)
        if (!page) {
          const pageId = reqParsed.page.toLowerCase()
          page = {
            id: pageId.endsWith('page') ? pageId.replace(/page$/i, '_page') : pageId + '_page',
            title: reqParsed.page,
            layout: 'single',
            components: []
          }
          pageMap.set(reqParsed.page, page)
        }
        
        if (reqParsed.component) {
          const componentDef = componentLibrary.getComponent(reqParsed.component)
          if (componentDef && componentDef.contains) {
            componentDef.contains.forEach(element => {
              const elementDef = componentLibrary.getElement(element.element)
              if (elementDef) {
                const elementId = element.element.toLowerCase().replace(/[^a-z0-9]/g, '_')
                if (!page.components.find((c: any) => c.id === elementId)) {
                  if (element.element === 'SubmitButton') {
                    // Find next page for submit button
                    const targets = reqParsed.page ? navigationMap.get(reqParsed.page) || [] : []
                    const navigateTo = targets.length > 0 ? 
                      targets[0].toLowerCase().replace(/page$/i, '_page') : undefined
                    
                    page.components.push({
                      id: 'submit_button',
                      type: 'button',
                      label: elementDef.props?.defaults?.text || 'Submit',
                      action: 'submit',
                      ...(navigateTo && { navigateTo })
                    })
                  } else if (elementDef.type === 'Button') {
                    page.components.push({
                      id: elementId,
                      type: 'button',
                      label: elementDef.props?.defaults?.text || element.element,
                      action: 'click'
                    })
                  } else {
                    page.components.push({
                      id: elementId,
                      type: elementDef.type.toLowerCase() === 'input' ? 'textInput' : 'display',
                      label: elementDef.props?.defaults?.placeholder || element.element,
                      ...elementDef.props?.defaults
                    })
                  }
                }
              }
            })
          }
        }
      }
    })
  }

  spec.pages = Array.from(pageMap.values())
  
  // Add default page if none exist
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
  
  // Add back buttons
  const entryPageId = pageOrder.length > 0 ? 
    pageOrder[0].toLowerCase().replace(/page$/i, '_page') : 
    spec.pages[0]?.id
  
  spec.pages.forEach(page => {
    if (page.id !== entryPageId && !page.components.find((c: any) => c.id === 'back_button')) {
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