# Speqq DSL Language Guide

## Overview
Speqq lets you write PRDs in natural language that automatically generate interactive prototypes. Write how you normally write - Speqq understands common PM terminology.

## Quick Start

### Basic Structure
```yaml
Product: YourProductName
Feature: YourFeatureName
About: Brief description of what this feature does

User Journeys:
  - Name: Journey Name
    User: User Type
    Steps:
      - User navigates to PageName
      - User clicks button
      - User enters information
    Requirements:
      - User can perform action with Component on Page
```

## Navigation Patterns

Speqq understands many ways to describe navigation:

✅ All of these work:
- `User navigates to LoginPage`
- `User goes to LoginPage`
- `User opens LoginPage`
- `User visits LoginPage`
- `User lands on LoginPage`
- `User arrives at LoginPage`
- `System redirects to DashboardPage`

## User Actions

### Clicking/Tapping
- `User clicks Save button`
- `User clicks Submit`
- `User taps Continue`
- `User presses Next`
- `User clicks the Login button`

### Form Input
- `User enters email`
- `User fills in password`
- `User types message`
- `User enters meeting title` (recognizes "title" as the field)
- `User selects date`
- `User picks time slot`
- `User adds attendees`

### Viewing Content
- `User sees list of items`
- `User views dashboard`
- `User sees weekly calendar view`

## Requirements Patterns

### Simple Actions
```yaml
Requirements:
  Functional:
    - User can create notes
    - User can search items  
    - User can delete records
    - User can cancel meetings
```

### Component-Specific Requirements
```yaml
Requirements:
  Functional:
    - User can login with LoginForm on LoginPage
    - User can search with SearchBar on HomePage
    - User can create tasks with TaskForm on TasksPage
```

### Using Parameters
```yaml
Requirements:
  Functional:
    - User can login with LoginForm on LoginPage using email and password
    - User can filter with FilterPanel on ResultsPage using category and date
```

## Pre-Built Components

Speqq includes common UI patterns:

### Forms
- `LoginForm` - Email, password, submit button
- `SignupForm` - Registration fields
- `SearchBar` - Search input with button
- Custom forms: `MeetingForm`, `TaskForm`, etc.

### Display Components  
- `Card` - Information display
- `List` - Item listings
- `Table` - Tabular data
- `Calendar` - Date-based views

### Pages
- `HomePage`
- `LoginPage` 
- `DashboardPage`
- `ProfilePage`
- `SettingsPage`
- Custom pages: Any name ending in "Page"

## Best Practices

### 1. Be Specific About Pages
Instead of: `User fills form`  
Write: `User fills in title on CreatePage`

### 2. Use Consistent Naming
If you reference `TasksPage` in one place, use `TasksPage` everywhere (not `Tasks Page` or `tasks page`)

### 3. Group Related Requirements
Put requirements inside the relevant journey when possible:
```yaml
User Journeys:
  - Name: Create Task
    Steps: [...]
    Requirements:
      - User can create tasks with TaskForm on TasksPage
      - System shall validate task has title
```

### 4. Natural Language is Preferred
Write how you would normally write a PRD. Speqq handles variations:
- "The user navigates to..." → ✅ Works
- "User goes to..." → ✅ Works  
- "Navigate to..." → ✅ Works (implied user)

## Common Patterns

### Login Flow
```yaml
User Journeys:
  - Name: User Login
    Steps:
      - User navigates to LoginPage
      - User enters email
      - User enters password  
      - User clicks Login button
      - System redirects to DashboardPage
    Requirements:
      - User can login with LoginForm on LoginPage
      - System shall validate credentials
      - System shall show error for invalid login
```

### CRUD Operations
```yaml
Requirements:
  Functional:
    - User can create items
    - User can view items
    - User can update items
    - User can delete items
    - User can search items
```

### Multi-Step Forms
```yaml
Steps:
  - User navigates to CheckoutPage
  - User enters shipping address
  - User clicks Next
  - User enters payment details
  - User clicks Place Order
  - System shows confirmation
```

## Debugging Tips

1. **Pages Not Created**: Make sure you use consistent page names and include "Page" suffix
2. **Components Missing**: Check that your requirement follows the pattern "User can X with Y on Z"
3. **Navigation Not Working**: Ensure your steps mention actual page names
4. **Form Fields Missing**: Be specific - "enters email" not just "enters information"

## Examples

See `/examples` directory for complete PRD examples:
- `meeting-scheduler.yaml` - Calendar and scheduling features
- `task-manager.yaml` - Todo list application
- `notes-app.yaml` - Note-taking application