// Keep existing UI component types - they work well
export type Layout = 'single' | 'two-column' | 'three-column'

export type TextInput = {
  id: string
  type: 'textInput'
  label: string
  placeholder?: string
  required?: boolean
  validation?: string  // e.g., "email", "min 8 chars"
}

export type Dropdown = {
  id: string
  type: 'dropdown'
  label: string
  options: string[]
  default?: string
}

export type Toggle = {
  id: string
  type: 'toggle'
  label: string
  default: boolean
}

export type Button = {
  id: string
  type: 'button'
  label: string
  action: 'submit' | 'save' | 'nav:back' | `nav:${string}` | 'cancel'
  navigateTo?: string
}

export type DisplayText = {
  id: string
  type: 'display'
  content: string
  style?: 'heading' | 'text' | 'caption' | 'error' | 'link'
}

export type Checkbox = {
  id: string
  type: 'checkbox'
  label: string
  default?: boolean
}

export type Component = TextInput | Dropdown | Toggle | Button | DisplayText | Checkbox

// New PRD Language Types
export type ComponentDefinition = {
  name: string
  params: string[]
  shows: string[]
  userCan: string[]
  validates?: Record<string, string>
}

export type ComponentInstance = {
  componentName: string
  args: (string | number | boolean)[]
}

export type Screen = {
  id: string
  layout: Layout
  shows: (Component | ComponentInstance | string)[]
  userCan: Array<{action: string, target?: string}>
  when: Array<{condition: string, then: string}>
}

export type Feature = {
  name: string
  description: string
  devices?: string[]
  users?: string[]
  platforms?: string[]
  userStory?: string
  acceptanceCriteria?: string[]
  functionalRequirements?: string[]
  performanceRequirements?: string[]
  components?: ComponentDefinition[]
  screens: Screen[]
}

export type PrototypeSpec = {
  version: number
  product: {
    id: string
    name: string
    description?: string
  }
  requirements?: Requirements
  pages: Page[]
}

// Helper type for parsing
export type Page = {
  id: string
  title: string
  layout: Layout
  components: Component[]
  sidebar?: Navigation
  header?: Navigation
  tabs?: Navigation
}

export type Navigation = {
  id: string
  type: 'navigation'
  style: 'sidebar' | 'tabs' | 'menu'
  items: Array<{
    label: string
    target?: string
  }>
}

export type Requirements = {
  functional?: string[]
  performance?: string[]
  security?: string[]
  business?: string[]
}

