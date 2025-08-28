# Speqq-DSL Implementation Plan

Goal: Deliver a working MVP where a PM can describe a base product and request small natural‑language changes that always produce two synchronized artifacts:
- PRD (human‑readable, Markdown)
- Prototype Spec (strict JSON that renders a simple UI)

The MVP favors correctness, safety, and traceability over polish.

## Product Principles
- Single source of truth: the Prototype Spec. PRD is generated from it.
- Strict constraints: approved components only; fixed layout enums; small, surgical changes.
- Guardrails: every change is a validated operation; reject out‑of‑scope requests.
- Traceability: version history of prompts, operations, and spec diffs.
- MVP first: minimize dependencies and scope; ship working functionality over polish.

## Constraints Recap
- Components: dropdown, toggle, textInput, button
- Layouts: oneColumn, twoColumn-67-33, twoColumn-50-50
- No arbitrary styling or new component types

## Core Data Model (TypeScript/Zod only for MVP)
- PrototypeSpec
  - version: number
  - product: { id, name }
  - pages: Page[]
- Page
  - id: string, title: string
  - layout: 'oneColumn' | 'twoColumn-67-33' | 'twoColumn-50-50'
  - components: Component[]
- Component (discriminated union by `type`)
  - textInput: { id, type: 'textInput', label, placeholder?, required? }
  - dropdown: { id, type: 'dropdown', label, options: string[], default: string }
  - toggle: { id, type: 'toggle', label, default: boolean }
  - button: { id, type: 'button', label, action: 'submit' | `nav:${pageId}` }

## Change DSL (allowed operations)
All ops are validated against the current spec and constraints. Keep minimal for MVP:
- setDefault: { op: 'setDefault', componentId, value }
- addOption: { op: 'addOption', componentId, value }
- renameLabel: { op: 'renameLabel', componentId, value }
- setLayout: { op: 'setLayout', pageId, value }
- addComponent (optional if needed by template): { op: 'addComponent', pageId, component }

## PRD Generation (deterministic)
- Markdown derived from the spec only:
  - Product summary
  - Per‑page: layout + component list (type, id, label, defaults, options)
  - Change log sourced from version history (prompt + ops summary)

---

# Phased Plan

## Phase 0 — Repo Setup (DONE)
- Next.js (App Router) + TypeScript + Tailwind
- Local dev command `npm run dev`

Acceptance: App boots with Next.js starter.

## Phase 1 — Spec + Renderer + PRD (Core Engine)
Focus: End‑to‑end loop without LLM. Manual ops to prove synchronization.

Deliverables:
- Zod types for PrototypeSpec and Change DSL
- Minimal deterministic React renderer for pages/layout/components
- PRD generator to Markdown from the current spec
- Hardcoded base template: "Music App with Signup and Preferences"
- Simple UI to:
  - View rendered prototype
  - View PRD (Markdown preview)
  - Apply a list of ops (JSON textarea) with validation errors shown inline

Acceptance:
- Rendering reflects the spec deterministically
- PRD updates exactly with spec changes
- Manual op application validates and rejects bad ops

## Phase 2 — Validation + Versioning + History
Focus: Safety + traceability.

Deliverables:
- Referential integrity checks for ops (IDs must exist, values in range)
- Operation validator (Zod) and spec validator (Zod)
- Version store with commit objects: { id, ts, userPrompt?, ops[], prevHash, newHash }
- Local persistence (localStorage) + export/import (download/upload JSON)
- History list with simple textual diff (no external diff lib in MVP)

Acceptance:
- Each change yields a new version with hash and ops captured
- History can be browsed; spec can be restored from any version
- Export/import round‑trips without loss

## Phase 3 — NL → DSL (LLM Integration)
Focus: Small, safe mapping to Change DSL. Use local Ollama if available; otherwise clearly prompt to install. No mocks.

Deliverables:
- API route `POST /api/nl-to-dsl` that:
  - Accepts { prompt, spec }
  - Uses Ollama (default: llama3.1:8b) via HTTP to map to ops
  - Validates returned ops; if invalid, returns a clarifying error
- Few‑shot prompt with guardrails + JSON output instruction
- UI panel to enter a natural language request; shows proposed ops before apply
- If Ollama not running, return actionable error with setup steps; keep manual ops path fully functional.

Acceptance:
- Typical requests produce valid ops:
  - "Change the default for Notifications to Email."
  - "Add Spanish to the language dropdown."
- Invalid/out‑of‑scope requests are rejected with clear guidance

Note: If Ollama isn’t available, provide a “mock model” toggle that returns canned ops for demo.

## Phase 4 — Templates + Diff Viewer + UX Polish (Minimal)
Focus: Demonstrating value broadly while keeping UI simple.

Deliverables:
- Template library (JSON files) selectable at start
- PRD change log sections (versioned entries with prompt + ops)
- Simple diff viewer between versions (textual)
- Small UX touches (inputs, split panes) using Tailwind

Acceptance:
- Users can pick a base template and iterate quickly
- Diff and change log make evolution obvious

## Phase 5 — Tests + Hardening
Focus: Confidence and guardrails.

Deliverables:
- Lightweight unit tests for: renderer (component mapping), PRD generator, validators
- Snapshot tests: PRD output for scripted changes
- Negative tests: attempts to add disallowed components/layouts

Acceptance:
- Test suite passes; core invariants protected

---

# Implementation Notes

- Validation: Zod only for MVP to keep deps minimal.
- Hashing: Use a stable JSON stringify + SHA‑256 for spec hashes.
- Storage: localStorage for MVP; optional file export for portability. No DB needed.
- Determinism: No random IDs—generate with stable seeds or user‑supplied IDs.
- Security: Never execute arbitrary code; strictly map component types.

# Success Criteria
- Always outputs both artifacts (PRD + Prototype Spec) on every change
- Prototype Spec is machine‑valid and directly renderable
- PRD is clear, structured, and stays in sync with the spec
- Changes are incremental and within constraints
- Each change is versioned and traceable

# Immediate Next Steps (to start Phase 1)
1. Add `lib/spec.ts` and `lib/ops.ts` with Zod types and helpers
2. Add `lib/prd.ts` for PRD Markdown generation
3. Add base template in `data/templates/music-app.json`
4. Build `app/page.tsx` with split view: Prototype | PRD | Apply Ops
5. Wire validators and error reporting in the Apply Ops form
