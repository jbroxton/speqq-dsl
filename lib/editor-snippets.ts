import { snippet } from '@codemirror/autocomplete'

// Define all snippets for Speqq DSL
export const speqqSnippets = [
  {
    label: '@page',
    type: 'snippet',
    detail: 'Declare a page',
    info: 'Declares a page entity (scaffolds Screens on commit)',
    apply: snippet(`@Page "\${Page Name}"`)
  },
  {
    label: '@journey',
    type: 'snippet',
    detail: 'User journey template',
    info: 'Creates a complete user journey structure',
    apply: snippet(`User Journeys:
  - Name: \${Journey Name}
    User: \${Admin}
    Steps:
      - \${User navigates to...}
      - \${User clicks...}
      - \${System responds...}`)
  },
  
  {
    label: '@feature',
    type: 'snippet', 
    detail: 'Complete feature template',
    info: 'Creates a full feature/PRD structure',
    apply: snippet(`Feature: \${FeatureName}
Domain: \${payments}
Version: 1.0
User: \${Admin}

About:
  \${Brief overview of the feature}

Problem:
  \${What problem does this solve?}

Solution:
  \${How this feature solves the problem}

User Journeys:
  - Name: \${Primary Journey}
    User: \${Admin}
    Steps:
      - \${Step 1}
      - \${Step 2}

Requirements:
  Functional:
    - \${User can...}
    - \${System shall...}`)
  },
  
  {
    label: '@loginform',
    type: 'snippet',
    detail: 'Login form requirement',
    info: 'Standard login form with authentication',
    apply: snippet(`- User can login with LoginForm on LoginPage using email and password
- System shall validate credentials against database
- System shall show error message for invalid credentials
- System shall redirect to DashboardPage on successful login`)
  },
  
  {
    label: '@requirements',
    type: 'snippet',
    detail: 'Requirements section',
    info: 'Functional and non-functional requirements',
    apply: snippet(`Requirements:
  Functional:
    - \${User can...}
    - \${System shall...}
    - \${Feature must...}
  Non-Functional:
    Performance: \${Page load time < 2s}
    Security: \${HTTPS required, JWT authentication}
    Accessibility: \${WCAG 2.1 AA compliant}`)
  },
  
  {
    label: '@product',
    type: 'snippet',
    detail: 'Product definition',
    info: 'Complete product entity',
    apply: snippet(`Product: \${ProductName}
Domain: \${task_management}
Version: 1.0

Users:
  - Admin
  - Member
  - Guest

Entities:
  Task:
    Types: [Personal, Work, Shared]
    Attributes: [id, title, description, status, assignee]
  
  Project:
    Types: [Internal, Client]
    Attributes: [id, name, status, owner]

Components:
  - TaskList
  - TaskForm
  - UserProfile
  - Dashboard
  - Navigation

Constraints:
  Platforms: [Web, iOS, Android]
  Compliance: [GDPR, SOC2]`)
  },
  
  {
    label: '@user',
    type: 'snippet',
    detail: 'User type definition',
    info: 'Define a user role with permissions',
    apply: snippet(`User: \${UserType}
Description: \${User role description}

Permissions:
  - \${create}
  - \${read}
  - \${update}
  - \${delete}

Attributes:
  Email:
    Type: string
    Required: true
  Name:
    Type: string
    Required: true
  Role:
    Type: string
    Default: "\${member}"

Constraints:
  CanAccess: [\${all}]
  DataAccess: \${own}`)
  },
  
  {
    label: '@usercan',
    type: 'snippet',
    detail: 'User can... requirement',
    info: 'User action requirement pattern',
    apply: snippet(`- User can \${action} with \${Component} on \${Page} using \${data}`)
  },
  
  {
    label: '@systemshall', 
    type: 'snippet',
    detail: 'System shall... requirement',
    info: 'System behavior requirement',
    apply: snippet(`- System shall \${validate|process|display} \${data} when \${condition}`)
  },
  
  {
    label: '@definitions',
    type: 'snippet',
    detail: 'Definitions section',
    info: 'Define key terms and concepts',
    apply: snippet(`Definitions:
  - Term: \${Term1}
    Definition: \${Clear explanation of the term}
  - Term: \${Term2}  
    Definition: \${What this means in the context}`)
  },
  
  {
    label: '@problem',
    type: 'snippet',
    detail: 'Problem statement',
    info: 'Describe the problem being solved',
    apply: snippet(`Problem:
  \${Users currently struggle with X because Y. This leads to Z negative outcomes.}`)
  },
  
  {
    label: '@solution',
    type: 'snippet',
    detail: 'Solution description',
    info: 'How the feature solves the problem',
    apply: snippet(`Solution:
  \${This feature provides X which allows users to Y, solving the problem of Z.}`)
  }
]

// Component snippets - these appear after "with" in requirements
export const componentSnippets = [
  { label: 'LoginForm', type: 'component', detail: 'Login form component' },
  { label: 'SignupForm', type: 'component', detail: 'User registration form' },
  { label: 'SearchBar', type: 'component', detail: 'Search input with button' },
  { label: 'UserCard', type: 'component', detail: 'User profile card' },
  { label: 'Dashboard', type: 'component', detail: 'Main dashboard view' },
  { label: 'Navigation', type: 'component', detail: 'Navigation menu' },
  { label: 'TaskList', type: 'component', detail: 'List of tasks' },
  { label: 'TaskForm', type: 'component', detail: 'Create/edit task form' },
  { label: 'Table', type: 'component', detail: 'Data table' },
  { label: 'Modal', type: 'component', detail: 'Modal dialog' }
]

// Page snippets - these appear after "on" in requirements
export const pageSnippets = [
  { label: 'HomePage', type: 'page', detail: 'Landing page' },
  { label: 'LoginPage', type: 'page', detail: 'Login page' },
  { label: 'SignupPage', type: 'page', detail: 'Registration page' },
  { label: 'DashboardPage', type: 'page', detail: 'Main dashboard' },
  { label: 'ProfilePage', type: 'page', detail: 'User profile' },
  { label: 'SettingsPage', type: 'page', detail: 'Settings page' },
  { label: 'TasksPage', type: 'page', detail: 'Tasks listing' }
]

// Action snippets - these appear after "can" in requirements
export const actionSnippets = [
  { label: 'login', type: 'action', detail: 'Authenticate user' },
  { label: 'logout', type: 'action', detail: 'Sign out user' },
  { label: 'create', type: 'action', detail: 'Create new item' },
  { label: 'edit', type: 'action', detail: 'Edit existing item' },
  { label: 'delete', type: 'action', detail: 'Remove item' },
  { label: 'view', type: 'action', detail: 'View details' },
  { label: 'search', type: 'action', detail: 'Search for items' },
  { label: 'filter', type: 'action', detail: 'Filter results' },
  { label: 'sort', type: 'action', detail: 'Sort items' },
  { label: 'upload', type: 'action', detail: 'Upload files' },
  { label: 'download', type: 'action', detail: 'Download files' },
  { label: 'share', type: 'action', detail: 'Share with others' }
]
