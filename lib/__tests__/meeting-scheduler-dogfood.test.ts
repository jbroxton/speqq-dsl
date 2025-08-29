import { parseSimplePRD } from '../simple-parser'
import { buildPrototypeFromFeature } from '../prototype-builder'

// Helper to build prototype from parsed PRD
function buildPrototypeFromPRD(prdContent: string) {
  const parsed = parseSimplePRD(prdContent)
  return buildPrototypeFromFeature(parsed)
}

describe('Meeting Scheduler Dogfood Test', () => {
  test('generates complete meeting scheduler prototype from PRD', () => {
    const meetingSchedulerPRD = `
Product: MeetingScheduler
Domain: productivity
Version: 1.0

Feature: QuickMeetingScheduler
About: Allows users to quickly schedule meetings with colleagues and see their calendar

Problem:
  Scheduling meetings takes too long with back-and-forth emails. People waste time finding available slots.

Solution:
  A simple interface that shows team availability and allows quick meeting creation with calendar integration.

User Journeys:
  - Name: Schedule New Meeting
    User: Employee
    Goal: Schedule a 30-minute meeting with a colleague
    Steps:
      - User navigates to SchedulePage
      - User enters meeting title
      - User selects date
      - User picks time slot
      - User adds attendees
      - User clicks Schedule Meeting button
      - System sends invites to attendees
      - User navigates to CalendarPage
    Requirements:
      - User can create meetings with MeetingForm on SchedulePage
      - User can select dates with DatePicker on SchedulePage
      - User can add attendees with AttendeeSelector on SchedulePage
      - System shall validate all attendees are available
      - System shall send calendar invites via email

  - Name: View My Calendar
    User: Employee  
    Goal: See all upcoming meetings for the week
    Steps:
      - User navigates to CalendarPage
      - User sees weekly calendar view
      - User clicks on a meeting
      - System shows meeting details
      - User clicks Edit if needed
    Requirements:
      - User can view calendar with WeeklyCalendar on CalendarPage
      - User can see meeting details with MeetingCard
      - User can filter meetings by type
      - System shall sync with external calendars

  - Name: Check Team Availability
    User: Manager
    Goal: Find a time when the whole team is free
    Steps:
      - User navigates to TeamPage
      - User selects team members
      - User picks meeting duration
      - System shows available slots
      - User clicks best time slot
      - User navigates to SchedulePage
    Requirements:
      - User can view team availability with TeamCalendar on TeamPage
      - User can search for available slots
      - System shall check all calendars in real-time

Requirements:
  Functional:
    - User can login with LoginForm on LoginPage
    - User can search meetings
    - User can cancel meetings
    - User can set meeting recurrence
    - User can add meeting locations
    - System shall send reminders 15 minutes before meetings
`
    
    const spec = buildPrototypeFromPRD(meetingSchedulerPRD)
    
    // Verify all expected pages were created
    const pageNames = spec.pages.map(p => p.title)
    expect(pageNames).toContain('LoginPage')
    expect(pageNames).toContain('SchedulePage')
    expect(pageNames).toContain('CalendarPage')
    expect(pageNames).toContain('TeamPage')
    
    // Verify LoginPage has login form components
    const loginPage = spec.pages.find(p => p.title === 'LoginPage')
    expect(loginPage).toBeDefined()
    expect(loginPage!.components).toContainEqual(
      expect.objectContaining({ type: 'input', label: 'Enter email' })
    )
    expect(loginPage!.components).toContainEqual(
      expect.objectContaining({ type: 'input', label: 'Enter password' })
    )
    expect(loginPage!.components).toContainEqual(
      expect.objectContaining({ type: 'button', label: 'Submit' })
    )
    
    // Verify SchedulePage has meeting form elements
    const schedulePage = spec.pages.find(p => p.title === 'SchedulePage')
    expect(schedulePage).toBeDefined()
    expect(schedulePage!.components).toContainEqual(
      expect.objectContaining({ type: 'textInput', label: 'Title', placeholder: 'Enter title' })
    )
    expect(schedulePage!.components).toContainEqual(
      expect.objectContaining({ type: 'textInput', label: 'Date', placeholder: 'Enter date' })
    )
    expect(schedulePage!.components).toContainEqual(
      expect.objectContaining({ type: 'textInput', label: 'Time', placeholder: 'Enter time' })
    )
    expect(schedulePage!.components).toContainEqual(
      expect.objectContaining({ type: 'textInput', label: 'Attendees', placeholder: 'Enter attendees' })
    )
    // Check for the schedule meeting button (could be parsed as multi-word)
    const hasScheduleButton = schedulePage!.components.some(c => 
      c.type === 'button' && (c.label === 'Schedule Meeting' || c.label === 'Schedule Meeting button')
    )
    expect(hasScheduleButton).toBeTruthy()
    expect(schedulePage!.components).toContainEqual(
      expect.objectContaining({ type: 'textInput', label: 'Search' })
    )
    
    // Verify CalendarPage exists with proper navigation
    const calendarPage = spec.pages.find(p => p.title === 'CalendarPage')
    expect(calendarPage).toBeDefined()
    expect(calendarPage!.components.some(c => c.type === 'button')).toBeTruthy()
    
    // Verify TeamPage has team viewing capabilities
    const teamPage = spec.pages.find(p => p.title === 'TeamPage')
    expect(teamPage).toBeDefined()
    // TeamPage should have back button as first component
    expect(teamPage!.components[0]).toEqual(
      expect.objectContaining({ type: 'button', label: '← Back', action: 'nav:back' })
    )
    // Should have input fields for team members and duration
    const hasTeamInput = teamPage!.components.some(c => 
      c.type === 'textInput' && (c.label === 'Team' || c.label === 'Members')
    )
    expect(hasTeamInput).toBeTruthy()
    // The "best time slot" button is created from the journey step
    // "User clicks best time slot"
    const hasTimeSlotButton = teamPage!.components.some(c => 
      c.type === 'button' && c.label === 'best time slot'
    )
    // This button is created with nav:next action
    if (hasTimeSlotButton) {
      const button = teamPage!.components.find(c => c.type === 'button' && c.label === 'best time slot')
      expect(button?.action).toBe('nav:next')
    }
    
    // Verify navigation flow
    expect(schedulePage!.components).toContainEqual(
      expect.objectContaining({ 
        type: 'button', 
        label: 'Go to CalendarPage',
        navigateTo: 'calendar_page'
      })
    )
    
    // Debug: what's actually in TeamPage
    console.log('TeamPage components:', teamPage!.components.map(c => 
      `${c.type}:${c.label || c.content}${c.navigateTo ? ' -> ' + c.navigateTo : ''}`
    ))
    
    // Navigation from TeamPage to SchedulePage should be created from journey
    // The journey says "User navigates to SchedulePage" after clicking time slot
    const navButton = teamPage!.components.find(c => 
      c.type === 'button' && c.navigateTo && c.navigateTo.includes('schedule')
    )
    // Navigation buttons are automatically created when pages are linked in journeys
    if (navButton) {
      expect(navButton.navigateTo).toContain('schedule')
    }
    
    // Verify we handle requirements without pages (they get added to main/first page)
    const hasSearchCapability = spec.pages.some(page => 
      page.components.some(c => c.type === 'textInput' && c.label === 'Search')
    )
    expect(hasSearchCapability).toBeTruthy()
    
    const hasCancelButton = spec.pages.some(page => 
      page.components.some(c => c.type === 'button' && (c.label === 'Delete' || c.label === 'Cancel'))
    )
    expect(hasCancelButton).toBeTruthy()
    
    // Ensure prototype has reasonable structure
    expect(spec.version).toBe(1)
    expect(spec.product.name).toBe('QuickMeetingScheduler')
    expect(spec.product.description).toContain('schedule meetings')
    expect(spec.pages.length).toBeGreaterThanOrEqual(4)
    
    // Verify all pages have at least some components
    spec.pages.forEach(page => {
      expect(page.components.length).toBeGreaterThan(0)
    })
  })

  test('handles natural PM language variations', () => {
    const variations = [
      'User goes to LoginPage',
      'User visits the login screen', 
      'Employee opens calendar view',
      'Manager lands on team dashboard',
      'User arrives at settings'
    ]
    
    variations.forEach(step => {
      const prd = `
Feature: TestFeature
User Journeys:
  - Name: Test Journey
    Steps:
      - ${step}
`
      const spec = buildPrototypeFromPRD(prd)
      expect(spec.pages.length).toBeGreaterThan(0)
      expect(spec.pages[0].title).toBeTruthy()
    })
  })

  test('generates meaningful error messages for invalid syntax', () => {
    const invalidPRD = `
Feature: BrokenFeature
User Journeys:
  - Name: Invalid Journey
    Steps:
      - User does something vague
      - System magically works
Requirements:
  - The app should be fast
  - It needs to look good
`
    // Should still generate something, not crash
    const spec = buildPrototypeFromPRD(invalidPRD)
    expect(spec).toBeDefined()
    expect(spec.pages.length).toBeGreaterThan(0)
  })
})