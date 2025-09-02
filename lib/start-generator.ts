export function generateSpeqqFromPrompt(prompt: string): string {
  const p = prompt.toLowerCase()
  // PRD-like scaffold with both Journeys and Screens
  if (p.includes('video') || p.includes('upload')) {
    return `
Product: SpeqqDemo
Feature: Upload Flow
About: Auto-generated scaffold from prompt

Problem:
  Creators need a fast way to upload and publish videos.

Solution:
  A simple 3-page flow: Upload, Review, Watch with clear navigation.

User Journeys:
  - Name: Creator uploads a video
    User: Creator
    Goal: Publish a video with a chosen visibility
    Steps:
      - User opens UploadPage
      - User enters title
      - User enters description
      - User clicks Next
      - System shows ReviewPage
      - User selects visibility
      - User clicks Publish
      - System shows WatchPage
    Requirements:
      - User can upload with UploadForm on UploadPage
      - User can set visibility on ReviewPage

Requirements:
  Functional:
    - Video has title and description
    - Visibility options include Public and Private
  NonFunctional:
    performance: First paint < 2s
    accessibility: WCAG AA

Screens:
  UploadPage:
    - Text: Upload your video
    - Field: Title (required)
    - Field: Description (optional)
    - Button: Next -> ReviewPage

  ReviewPage:
    - Dropdown: Visibility [Public, Private]
    - Button: Publish -> WatchPage

  WatchPage:
    - Text: Video Player (placeholder)
`.trim() + '\n'
  }

  // Generic PRD-like scaffold
  return `
Product: SpeqqDemo
Feature: New App
About: Auto-generated scaffold from prompt

Problem:
  Users need to complete a basic flow.

Solution:
  Two screens with simple navigation.

User Journeys:
  - Name: Basic Flow
    User: User
    Steps:
      - User opens HomePage
      - User clicks Go to Settings
      - System shows SettingsPage

Requirements:
  Functional:
    - Provide a settings toggle
  NonFunctional:
    performance: First paint < 2s

Screens:
  HomePage:
    - Text: Welcome
    - Button: Go to Settings -> SettingsPage

  SettingsPage:
    - Toggle: Notifications (off)
    - Button: Back -> HomePage
`.trim() + '\n'
}
