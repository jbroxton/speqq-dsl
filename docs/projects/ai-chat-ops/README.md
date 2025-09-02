# AI Chat → Ops (TDD Project)

## 1) CUJ & Goal
- CUJ: A PM uses AI Chat to tweak the prototype without editing YAML. They ask: “Rename Publish to Post and set visibility default to Private.” The app previews the change, then applies it to the DSL/source.
- Goal: Provide a constrained Ops engine and a prompt→ops mapper so chat requests become safe, validated operations applied to the live prototype.

## 2) Gherkin (Acceptance)
Feature: Chat-driven prototype edits
  Scenario: Rename button and set dropdown default
    Given a prototype with a Review page containing a "Publish" button and a "Visibility" dropdown with options [Public, Private] and default Public
    When the user asks "Rename Publish to Post and default visibility to Private"
    Then the system produces ops [renameLabel, setDefault]
    And applying the ops updates the prototype so the button shows "Post" and the dropdown default is "Private"

## 3) Build Plan (minimal)
- Define Ops: renameLabel, addOption, setDefault, setLayout, addComponent.
- Implement applyOps(spec, ops) with validation and pure updates.
- Implement mapPromptToOps(prompt, spec) with deterministic patterns (no network) that find matching component IDs.
- Unit tests: ops application and prompt mapping (Jest).

## 4) Notes
- This project is design-time only (no codegen). The prototype is a storyboard for PM iteration and PRD handoff.
- Later: wire /api/chat-to-ops to Ollama; keep mapPromptToOps as fallback for tests.
