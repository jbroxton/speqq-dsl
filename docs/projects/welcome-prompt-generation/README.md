# Welcome Prompt → Prototype + PRD (TDD Project)

## 1) CUJ & Goal
- CUJ: As a new user, I type a simple prompt and instantly get a clickable prototype plus a PRD scaffold I can hand to engineering/LLM.
- Goal: From a blank state, map prompt → Speqq (Screens DSL) deterministically for common flows; render prototype; produce PRD.md with scaffolded sections.

## 2) Gherkin (Acceptance)
Feature: First-time prompt to prototype
  Scenario: Generate upload flow from a simple prompt
    Given I enter "A video upload flow with Upload, Review (visibility: Public/Private), and Watch pages"
    When the system generates a Speqq PRD
    Then the YAML contains Feature, Screens, UploadPage, ReviewPage, WatchPage
    And ReviewPage has a Visibility dropdown [Public, Private] and a Publish button -> WatchPage
    And parsing the YAML produces a spec with ≥ 3 pages
    And PRD.md includes sections Feature, User Journeys, Screens, Non-Functional, Phases & Rollout, Open Questions

## 3) String Test Criteria (Pass/Fail)
- YAML must include keys: "Feature:", "Screens:", and names: UploadPage, ReviewPage, WatchPage.
- ReviewPage must have lines: "Dropdown: Visibility [Public, Private]" and "Button: Publish -> WatchPage".
- Parsed spec pages.length ≥ 3.
- PRD.md must include headings: "# Feature", "## User Journeys", "## Screens", "## Non-Functional", "## Phases & Rollout", "## Open Questions".
- Fail if any required section is missing or parse yields < 1 page.

Notes
- Deterministic fallback generator is used for tests; API may later call Ollama and fallback to this mapping.
