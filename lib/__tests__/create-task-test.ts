import { parseHierarchicalPRD } from '../hierarchical-parser'

describe('Create Task Screen Test', () => {
  it('should properly expand TaskForm component', () => {
    const prd = `Feature: Task Management
Description: Help users organize and track their daily tasks

Components:
  TaskForm(title, submitText):
    shows:
      - "Text: {title}"
      - "Field: Task Name (required)"
      - "Field: Description"
      - "Dropdown: Priority [Low, Medium, High]"
      - "Dropdown: Project [Project A, Project B, None]"
      - "Toggle: Set Reminder (off)"
      - "Button: {submitText} -> Dashboard"
      - "Button: Cancel -> Dashboard"

Screens:
  Create_Task:
    - TaskForm("Create New Task", "Create Task")
`

    const spec = parseHierarchicalPRD(prd)
    const createTaskPage = spec.pages.find(p => p.id === 'createtask')
    
    console.log('All pages:', spec.pages.map(p => p.id))
    console.log('Create Task Page:', createTaskPage)
    if (createTaskPage) {
      console.log('Create Task Page components:')
      createTaskPage.components.forEach((comp, i) => {
        console.log(`  ${i}: ${comp.type} - ${comp.type === 'display' ? comp.content : comp.label}`)
      })
    }
    
    // Should have all the components from TaskForm
    expect(createTaskPage?.components).toHaveLength(8) // 1 text, 2 fields, 2 dropdowns, 1 toggle, 2 buttons
    
    // Check specific components
    const textComponent = createTaskPage?.components[0]
    expect(textComponent?.type).toBe('display')
    expect(textComponent?.content).toBe('Create New Task')
    
    const submitButton = createTaskPage?.components.find(c => 
      c.type === 'button' && c.label === 'Create Task'
    )
    expect(submitButton).toBeDefined()
    expect(submitButton?.navigateTo).toBe('Dashboard')
  })
})