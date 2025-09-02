# PRD ↔ Prototype Linking (TDD Project)

## 1) CUJ & Goal
- CUJ: As a user, I can create a PRD and an interactive prototype from it. Changes to the PRD and the prototype are linked and reflect each other (via safe, explainable ops). Target fidelity: low–mid, clickable flows (no real backend).
- Goal: Keep DSL (Speqq PRD) as single source of truth while enabling fast tinkering in the prototype. AI assists by proposing validated ops; users accept to update DSL.

## 2) Gherkin (Acceptance)
Feature: PRD and Prototype are linked
  Scenario: Create PRD and prototype
    Given a valid Speqq PRD (Screens or Journeys)
    When the system parses and renders it
    Then a clickable prototype is shown with the first screen and navigation

  Scenario: Edit PRD and see prototype update
    Given a PRD with a button labeled "Publish"
    When I rename the label in the PRD to "Post"
    Then the prototype shows a button labeled "Post"

  Scenario: Edit prototype via AI and update PRD
    Given a PRD and a rendered prototype with a "Visibility" dropdown
    When I ask AI to "Add Unlisted and default to Private"
    Then the system proposes ops [{addOption, setDefault}] and previews the change
    And when I accept, the PRD text is updated to include "Unlisted" and default "Private"

## 3) String Test Criteria (Pass/Fail)
- Create: pass if spec contains ≥1 page and the rendered UI includes the page title text.
- PRD→Prototype: pass if changing YAML label to "Post" results in a rendered button whose text includes "Post".
- Prototype→PRD: pass if API response JSON equals keys {ops, valid, errors, questions?} and applying ops yields dropdown.default === "Private" and options contains "Unlisted"; PRD text contains these changes after acceptance.
- Fail if parsing returns zero pages; or any op targets unknown ids; or ambiguous requests return valid=true without questions.

Notes
- Prototype is a design-time storyboard with basic navigation and placeholders. No real services.
