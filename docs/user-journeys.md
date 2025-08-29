# Speqq DSL - Product Requirements Document

## Product: Speqq
**Domain:** Developer Tools / Productivity  
**Version:** 1.0  
**Owner:** Product Team

## About
Speqq is a DSL (Domain Specific Language) that allows Product Managers to write PRDs in a natural format that automatically generates interactive prototypes.

## Problem
Product Managers spend hours writing PRDs in docs, then developers build prototypes that don't match. Requirements drift from the original vision. PMs can't quickly test ideas or iterate on flows.

## Solution  
Provide a natural language DSL where PMs write PRDs that automatically compile to interactive prototypes. Real-time preview ensures requirements match implementation.

## Goals
- PMs can write in a language similar to how they write PRDs today
- Language is intuitive and easy to learn (< 10 minutes)
- Prototypes are generated automatically from PRD text
- No coding knowledge required

## User Personas

### Primary: Product Manager (PM)
- Writes PRDs regularly in docs/wikis
- Wants prototypes to match requirements
- Needs to iterate quickly on ideas
- Not technical/doesn't code

### Secondary: Designer
- Reviews PRDs and prototypes
- Provides feedback on user flows
- May suggest UI improvements

## Feature: PRD Editor
**About:** Core editor experience for writing PRDs and seeing prototypes

### Navigation Patterns
The DSL supports natural navigation patterns that PMs commonly write:

**Forward Navigation:**
- User navigates to PageName
- User goes to PageName
- User opens PageName
- User visits PageName
- User lands on PageName
- User arrives at PageName

**Back Navigation:**
- User clicks Back button
- User returns to previous page
- User navigates back to PageName
- User goes back
- User returns to PageName
- System shows back button

**Navigation Requirements:**
- Every page (except the first) automatically includes a back button
- Back buttons maintain navigation history
- Users can explicitly reference back navigation in journeys

## Navigation & Back Button Support

### Navigation Patterns
The DSL supports natural navigation patterns that PMs write:
- Forward navigation: "User navigates to PageName", "User goes to PageName"
- Back navigation: "User clicks Back button", "User returns to previous page", "User goes back"
- Home navigation: "User returns to HomePage", "User navigates back to HomePage"

### Navigation Requirements
- Every page (except home/first page) shall have a Back button
- System shall maintain navigation history
- Back button shall return to the previous page in history
- Navigation shall feel natural and predictable

### User Journeys

#### Journey 1: First Time User Setup
**Actor**: Product Manager  
**Goal**: Create their first working prototype

**Steps**:
1. PM opens Speqq editor
2. PM creates new Product file (defines the product space)
3. PM creates User file (defines user types)
4. PM creates Feature file (writes the PRD)
5. PM sees prototype generate in real-time
6. PM clicks through prototype to test flows
7. PM clicks Back button to return to previous page
8. PM verifies navigation history works correctly

**Requirements**:
- User can create files with FileTree on EditorPage
- User can write YAML with CodeEditor on EditorPage
- System shall parse PRD in real-time
- System shall display prototype with PrototypeViewer on EditorPage
- User can navigate between prototype pages
- System shall parse "User navigates to PageName" and create pages
- System shall parse "User clicks ButtonName" and add buttons
- System shall parse "User can ACTION with COMPONENT on PAGE" and generate UI
- System shall add Back button to every page except the first
- User can click Back button to return to previous page
- System shall maintain navigation history across page changes

**Acceptance Criteria**:
- Given PM writes valid PRD, When they save, Then prototype appears within 1 second
- Given PM writes user journey with pages, When parsed, Then all pages are created
- Given PM writes requirements, When parsed, Then UI components appear on correct pages
- Given prototype has multiple pages, When PM clicks navigation, Then page changes
- Given PM writes "User navigates to LoginPage", When parsed, Then LoginPage is created
- Given PM writes "User clicks Save button", When parsed, Then Save button appears on current page
- Given PM writes "User can login with LoginForm on LoginPage", When parsed, Then full login UI appears
- Given page is not the first page, When rendered, Then Back button appears at top
- Given user on second page, When clicks Back, Then returns to first page
- Given PM writes "User clicks Back button", When parsed, Then journey supports back navigation

#### Journey 2: Writing a Feature PRD
**Actor**: Product Manager  
**Goal**: Define a new feature and see it as prototype

**Steps**:
1. PM navigates to editor
2. PM creates new Feature file
3. PM types @ to see available snippets
4. PM selects @feature template
5. PM fills in:
   - Feature name and description
   - User journeys (how users flow through screens)
   - Requirements (what users can do)
6. Prototype updates live as PM types
7. PM tests prototype by clicking through it

**Requirements**:
- User can trigger snippets with @ on EditorPage
- System shall show snippet menu with available templates
- User can select snippet with Tab or Click
- System shall insert template with placeholders
- System shall parse PRD as PM types
- System shall update prototype without page refresh
- System shall provide @journey, @feature, @requirements templates
- System shall support live preview updating in real-time
- User can click through prototype pages and interactions

**Acceptance Criteria**:
- Given PM types @feature, When snippet menu appears, Then feature template is first option
- Given PM selects snippet, When inserted, Then cursor is at first placeholder
- Given PM modifies PRD, When they stop typing, Then prototype updates within 500ms
- Given PRD has syntax error, When parsed, Then error shows but prototype remains visible
- Given PM types @journey, When selected, Then journey template with steps and requirements appears
- Given prototype updates, When PM clicks buttons, Then navigation works between pages

#### Journey 3: Using Intellisense
**Actor**: Product Manager  
**Goal**: Write requirements faster with autocomplete

**Steps**:
1. PM starts typing requirement "User can..."
2. Intellisense suggests actions: login, create, search, etc.
3. PM types "with..." 
4. Intellisense shows components: LoginForm, SearchBar, etc.
5. PM types "on..."
6. Intellisense shows pages: HomePage, LoginPage, etc.
7. PM completes requirement with guided help

**Requirements**:
- System shall show autocomplete after "User can "
- System shall show component list after "with "
- System shall show page list after "on "
- User can navigate suggestions with arrow keys
- User can accept suggestion with Tab or Enter
- System shall include custom components from Product definition
- System shall provide pre-built components (LoginForm, SearchBar, etc.)
- System shall support extensible component library

**Acceptance Criteria**:
- Given PM types "User can ", When autocomplete appears, Then common actions are listed
- Given PM selects action and types "with ", When autocomplete appears, Then relevant components show
- Given component doesn't exist, When PM uses it, Then prototype shows placeholder
- Given PM uses arrow keys, When navigating list, Then selection moves and preview updates
- Given Product defines custom components, When PM types "with ", Then custom components appear in list
- Given PM uses LoginForm component, When prototype renders, Then email/password fields and submit button appear

## Success Metrics
- PM can create first prototype in < 5 minutes
- 90% of requirements parse correctly to UI
- Prototype matches PRD intent 95% of time
- Zero code written by PM

## Constraints & Principles
1. **Natural Language First**: If a PM would write it, we should parse it
2. **Fail Gracefully**: Always show something, even if parsing fails  
3. **Progressive Disclosure**: Start simple, reveal advanced features as needed
4. **Real-time Feedback**: Show results immediately, no compile step
5. **Forgiving Syntax**: Support variations (navigates/goes/visits)

## Example PRD in Speqq

```yaml
Product: TaskManager
Domain: productivity
Version: 1.0

Feature: TaskCreation
About: Users need to quickly capture tasks

Problem: 
  Users forget important tasks without a quick capture method

Solution:
  Provide a simple interface to quickly add and manage tasks

User Journeys:
  - Name: Quick Task Capture
    User: User
    Goal: Capture a new task quickly
    Steps:
      - User opens TasksPage
      - User clicks Add Task button
      - User navigates to AddTaskPage  
      - User enters task details
      - User clicks Save
      - System shows success message
      - User clicks Back button
      - User returns to TasksPage
      - User sees new task in list
    Requirements:
      - User can create tasks with TaskForm on AddTaskPage
      - System shall validate task has title
      - System shall show success message after save
      - System shall show Back button on AddTaskPage
      - User can navigate back to TasksPage with Back button
    Acceptance Criteria:
      - Given user on TasksPage, When clicks Add Task, Then navigates to AddTaskPage
      - Given user on AddTaskPage, Then Back button appears at top
      - Given user clicks Back, Then returns to TasksPage
      - Given empty title, When user saves, Then error "Title required" shows
      - Given valid task, When saved, Then success message shows
      
  - Name: View and Complete Tasks
    User: User
    Goal: See all tasks and mark them complete
    Steps:
      - User navigates to TasksPage
      - User sees list of tasks
      - User clicks checkbox next to task
      - System marks task as complete
      - User clicks on task title
      - User navigates to TaskDetailPage
      - User views task details
      - User clicks Back button
      - User returns to TasksPage
    Requirements:
      - User can view tasks with TaskList on TasksPage
      - User can mark tasks complete with Checkbox
      - System shall strike through completed tasks
      - User can view task details on TaskDetailPage
      - System shall show back button on TaskDetailPage
    Acceptance Criteria:
      - Given tasks exist, When page loads, Then all tasks show in list
      - Given task uncompleted, When checkbox clicked, Then task shows strikethrough
      - Given task completed, When checkbox clicked, Then strikethrough removed
```

This PRD structure would generate:
- TasksPage with Add Task button and TaskList
- TaskForm with validation and Back button
- TaskDetailPage with task information and Back button
- TaskList with checkboxes for each task
- Visual feedback for completed tasks
- Navigation history tracking for proper back button behavior

## Key Structure Points:
1. **Feature** is the top-level container for a capability
2. **User Journeys** live inside Features - each journey is a workflow
3. **Requirements** live inside User Journeys - they specify what's needed for that journey
4. This mirrors how PMs think: Feature → User Flows → Specific Requirements
5. **Navigation** is built-in - back buttons are automatic, and PMs can write natural navigation flows
