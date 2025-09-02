import { PrototypeSpec, Page, Component, Layout } from '@/lib/types'

function id(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim().replace(/\s+/g, '_')
}

function titleCase(s: string): string {
  return s.replace(/(^|\s)\w/g, (m) => m.toUpperCase()).replace(/\s+/g, ' ').trim()
}

type Blueprint = {
  name: string
  pages: Array<{ title: string; components: Component[]; layout?: Layout }>
}

// Deterministic, low-fidelity blueprint generator for common app prompts
export function generateBlueprintSpec(prompt: string): PrototypeSpec {
  const p = (prompt || '').toLowerCase()

  const blueprint = matchBlueprint(p)

  const pages: Page[] = blueprint.pages.map((pg) => ({
    id: id(pg.title),
    title: pg.title,
    layout: pg.layout || 'single',
    components: pg.components,
  }))

  return {
    version: 1,
    product: {
      id: id(blueprint.name || 'app'),
      name: blueprint.name || 'App',
      description: 'Auto-blueprint from prompt',
    },
    pages,
  }
}

// Helper to emit Screens YAML from a natural prompt
export function generateScreensYamlFromPrompt(prompt: string): string {
  const spec = generateBlueprintSpec(prompt)
  // Lazy import to avoid circulars at module top
  const { default: _ } = { default: null as any }
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const writer = require('@/lib/dsl-writer')
  return writer.specToScreensYaml(spec)
}

function matchBlueprint(p: string): Blueprint {
  if (p.includes('music')) return musicBlueprint()
  if (p.includes('video')) return videoBlueprint()
  if (p.includes('todo') || p.includes('task')) return todoBlueprint()
  if (p.includes('auth') || p.includes('login') || p.includes('sign in') || p.includes('signin')) return authBlueprint()
  if (p.includes('note')) return notesBlueprint()
  if (p.includes('travel') || p.includes('trip') || p.includes('flight')) return travelBlueprint()
  if (p.includes('reservation') || p.includes('reserve') || p.includes('restaurant') || p.includes('booking') || p.includes('book')) return reservationsBlueprint()
  if (p.includes('alarm') || p.includes('clock')) return alarmBlueprint()
  return genericBlueprint(p)
}

function display(content: string, style?: 'heading' | 'text' | 'caption'): Component {
  return { id: id(content) || `display_${Math.random().toString(36).slice(2, 8)}`, type: 'display', content, style }
}
function button(label: string, action: Component['action'], navigateTo?: string): Component {
  const nav = (action as string).startsWith('nav:') ? (action as string).slice(4) : undefined
  return { id: id(label) || `btn_${Math.random().toString(36).slice(2, 8)}`, type: 'button', label, action, navigateTo: navigateTo || nav }
}
function text(label: string, placeholder?: string): Component {
  return { id: id(label) || `in_${Math.random().toString(36).slice(2, 8)}`, type: 'textInput', label, placeholder }
}

function musicBlueprint(): Blueprint {
  const name = 'Music App'
  return {
    name,
    pages: [
      {
        title: 'Home',
        components: [
          display('Music App', 'heading'),
          button('Browse', 'nav:browse'),
          button('Search', 'nav:search'),
          button('Library', 'nav:library'),
        ],
      },
      {
        title: 'Browse',
        components: [
          display('Browse', 'heading'),
          display('Albums Grid (placeholder)'),
          button('Open Album', 'nav:player'),
          button('Back', 'nav:back', 'home'),
        ],
      },
      {
        title: 'Search',
        components: [
          display('Search', 'heading'),
          text('Query', 'Type to search'),
          button('Search', 'submit'),
          display('Results List (placeholder)'),
          button('Play Result', 'nav:player'),
          button('Back', 'nav:back', 'home'),
        ],
      },
      {
        title: 'Library',
        components: [
          display('Library', 'heading'),
          display('Saved Items (placeholder)'),
          button('Play', 'nav:player'),
          button('Back', 'nav:back', 'home'),
        ],
      },
      {
        title: 'Player',
        components: [
          display('Player', 'heading'),
          display('Artwork (placeholder)'),
          display('Controls (placeholder)'),
          button('Back', 'nav:back', 'browse'),
        ],
      },
    ],
  }
}

function videoBlueprint(): Blueprint {
  const name = 'Video Uploader'
  return {
    name,
    pages: [
      {
        title: 'Upload',
        components: [display('Upload', 'heading'), text('Title'), text('Description'), button('Next', 'nav:review')],
      },
      {
        title: 'Review',
        components: [display('Review', 'heading'), display('Visibility (placeholder)'), button('Publish', 'nav:watch')],
      },
      { title: 'Watch', components: [display('Watch', 'heading'), display('Player (placeholder)'), button('Back', 'nav:back', 'upload')] },
    ],
  }
}

function todoBlueprint(): Blueprint {
  const name = 'Todo App'
  return {
    name,
    pages: [
      {
        title: 'Home',
        components: [display('Todos', 'heading'), button('Add Task', 'nav:addtask'), display('List (placeholder)')],
      },
      { title: 'AddTask', components: [display('Add Task', 'heading'), text('Task Name'), button('Create', 'submit'), button('Back', 'nav:back', 'home')] },
      { title: 'TaskDetail', components: [display('Task Detail', 'heading'), button('Back', 'nav:back', 'home')] },
    ],
  }
}

function authBlueprint(): Blueprint {
  const name = 'Auth Flow'
  return {
    name,
    pages: [
      {
        title: 'Login',
        components: [display('Please Sign In', 'heading'), text('Username'), text('Password'), button('Sign In', 'nav:home'), button('Forgot Password', 'nav:reset')],
      },
      { title: 'Reset', components: [display('Reset Password', 'heading'), text('Email'), button('Send Reset Link', 'nav:login'), button('Back', 'nav:login')] },
      { title: 'Home', components: [display('Welcome', 'heading'), button('Go to Settings', 'nav:settings'), button('Logout', 'nav:login')] },
      { title: 'Settings', components: [display('Settings', 'heading'), display('Toggles (placeholder)'), button('Back', 'nav:back', 'home')] },
    ],
  }
}

function genericBlueprint(p: string): Blueprint {
  const name = titleCase((p.match(/[a-z ]{3,}/i)?.[0] || 'New App').trim())
  return {
    name,
    pages: [
      { title: 'Home', components: [display(name, 'heading'), button('Next', 'nav:second')] },
      { title: 'Second', components: [display('Second Page', 'heading'), button('Back', 'nav:back', 'home')] },
    ],
  }
}

function notesBlueprint(): Blueprint {
  const name = 'Notes App'
  return {
    name,
    pages: [
      {
        title: 'Notes',
        components: [
          display('Notes', 'heading'),
          display('List (placeholder)'),
          button('Add Note', 'nav:addnote'),
        ],
      },
      {
        title: 'AddNote',
        components: [
          display('Add Note', 'heading'),
          text('Title'),
          text('Content'),
          button('Save', 'submit'),
          button('Back', 'nav:back', 'notes'),
        ],
      },
      {
        title: 'NoteDetail',
        components: [display('Note Detail', 'heading'), button('Back', 'nav:back', 'notes')],
      },
    ],
  }
}

function travelBlueprint(): Blueprint {
  const name = 'Travel App'
  return {
    name,
    pages: [
      {
        title: 'Search',
        components: [
          display('Search Flights', 'heading'),
          text('From', 'City or Airport'),
          text('To', 'City or Airport'),
          text('Dates', 'YYYY-MM-DD'),
          button('Search', 'submit'),
        ],
      },
      {
        title: 'Results',
        components: [
          display('Results', 'heading'),
          display('Flights List (placeholder)'),
          button('Select Flight', 'nav:booking'),
          button('Back', 'nav:back', 'search'),
        ],
      },
      {
        title: 'Booking',
        components: [
          display('Booking', 'heading'),
          display('Passenger Form (placeholder)'),
          button('Reserve', 'nav:confirmation'),
          button('Back', 'nav:back', 'results'),
        ],
      },
      {
        title: 'Confirmation',
        components: [display('Confirmation', 'heading'), display('Itinerary (placeholder)'), button('Back', 'nav:back', 'search')],
      },
    ],
  }
}

function reservationsBlueprint(): Blueprint {
  const name = 'Reservations App'
  return {
    name,
    pages: [
      {
        title: 'Search',
        components: [
          display('Find a Table', 'heading'),
          text('Location', 'City or ZIP'),
          text('Party Size', '2'),
          text('DateTime', 'YYYY-MM-DD HH:mm'),
          button('Find Table', 'submit'),
        ],
      },
      {
        title: 'Availability',
        components: [
          display('Available Times', 'heading'),
          display('Times Grid (placeholder)'),
          button('Select Time', 'nav:reserve'),
          button('Back', 'nav:back', 'search'),
        ],
      },
      {
        title: 'Reserve',
        components: [
          display('Reservation Details', 'heading'),
          display('Contact Form (placeholder)'),
          button('Confirm', 'nav:confirmation'),
          button('Back', 'nav:back', 'availability'),
        ],
      },
      {
        title: 'Confirmation',
        components: [display('Reservation Confirmed', 'heading'), display('Details (placeholder)'), button('Back', 'nav:back', 'search')],
      },
    ],
  }
}

function alarmBlueprint(): Blueprint {
  const name = 'Alarm App'
  return {
    name,
    pages: [
      {
        title: 'Alarms',
        components: [
          display('Alarms', 'heading'),
          display('Alarm List (placeholder)'),
          button('Add Alarm', 'nav:addalarm'),
        ],
      },
      {
        title: 'AddAlarm',
        components: [
          display('Add Alarm', 'heading'),
          text('Time', '07:00'),
          text('Label', 'Wake up'),
          button('Save', 'submit'),
          button('Back', 'nav:back', 'alarms'),
        ],
      },
    ],
  }
}
