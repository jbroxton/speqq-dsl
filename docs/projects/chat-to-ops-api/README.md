# Chat → Ops API & Preview (TDD Project)

## 1) CUJs & Goal
- CUJ 1: As a PM, I type “Rename Publish to Post and default visibility to Private” in AI Chat; I see a preview change in the prototype; when I accept, the DSL updates accordingly.
- CUJ 2: As a PM, I ask “Add Unlisted to visibility options”; I see the new option and can set it as default via a follow‑up.
- CUJ 3: As a PM, if I reference something ambiguous (“Rename confirm”), the system asks up to 3 clarifying questions instead of making unsafe changes.
- Goal: A safe, explainable Chat→Ops path that produces validated ops and an immediate preview without mutating the source DSL until acceptance.

## 2) Gherkin (Acceptance Scenarios)
Feature: Chat-driven prototype edits via Ops API
  Scenario: Rename and set default
    Given a spec with a "Publish" button and a "Visibility" dropdown [Public, Private] default Public
    When the user asks "Rename Publish to Post and default visibility to Private"
    Then the API returns ops [{renameLabel publish_button→Post}, {setDefault visibility_dropdown→Private}] with valid=true and errors=[]
    And applying ops updates the prototype to show "Post" and default "Private"

  Scenario: Add dropdown option
    Given a spec with a "Visibility" dropdown [Public, Private]
    When the user asks "Add Unlisted to visibility"
    Then the API returns an op {addOption visibility_dropdown→Unlisted} with valid=true

  Scenario: Ambiguity yields questions
    Given a spec with two buttons "Confirm" and "Confirm Payment"
    When the user asks "Rename confirm to Continue"
    Then the API responds with valid=false and questions containing a disambiguation prompt

## 3) String Test Criteria (Pass/Fail)
- Pass if API JSON matches exactly:
  - keys: ops (array), valid (boolean), errors (array), questions (optional array), source ("ollama"|"fallback").
  - Example success body: {"valid":true,"errors":[],"ops":[{"op":"renameLabel","componentId":"publish_button","value":"Post"},{"op":"setDefault","componentId":"visibility_dropdown","value":"Private"}],"source":"fallback"}
- Pass if preview spec after applyOps contains:
  - Button label changed to "Post".
  - Dropdown default equals "Private" and includes "Private" in options.
- Fail if:
  - Any op targets an unknown componentId/pageId.
  - Any op has an unsupported type or invalid layout.
  - Ambiguous prompt returns valid=true without questions.

Notes
- Implementation will first use a deterministic fallback mapper (no network) for tests, then wire Ollama in /api/chat-to-ops.
