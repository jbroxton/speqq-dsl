Project Vision

We are building Speqq — an app like Cursor for PRDs (Product Requirements Documents).
	•	Problem: PMs today write PRDs in scattered docs; prototypes and tickets drift.
	•	Solution: Speqq lets a PM write a PRD, and we compile it into a simple prototype that stays in sync.
	•	Innovation: A controlled DSL called Speqq (.sp files) acts as the single source of truth.
	•	PRD prose ↔ DSL ↔ Prototype
	•	Goal: Deliver a working MVP prototype app that demonstrates this concept.

⸻

Core Product Principles
	1.	Simplicity: MVP first. Only the most essential P0 features.
	2.	Consistency: All generated code follows best practices (Next.js + TS + Tailwind + Shadcn).
	3.	Human-first: PMs should feel like they’re just writing requirements, not coding.
	4.	Single Source of Truth: The .sp file (Speqq DSL) defines requirements + prototype.
	5.	Transparency: Show both the PRD and prototype side by side.

MVP P0 Scope

We are not building everything. We are building a demo prototype app that showcases the concept.

Features to include
	•	PRD Editor
	•	Write requirements in a DSL (.sp / Speqq format) inside a Monaco editor.
	•	Validate DSL against Zod schema.
	•	Prototype Preview
	•	Live rendering of DSL as a prototype UI.
	•	Components supported (P0): dropdown, toggle, textInput, button.
	•	Layouts supported (P0): oneColumn, twoColumn-50-50.


Coding Standards & Best Practices

General
	•	TypeScript everywhere — no any.
	•	Strict null checks — safe handling of optional fields.
	•	Functional React components only.
	•	Hooks over classes.
	•	Descriptive names (no tmp, foo, bar).
	•	Comments for tricky logic.

Next.js
	•	Use App Router (app/ directory).
	•	Server Components by default, Client Components only for interactivity.
	•	Follow file naming conventions (page.tsx, layout.tsx).

Tailwind + Shadcn
	•	Use Shadcn/ui components for inputs, buttons, dropdowns, toggles.
	•	Tailwind for layout & spacing (grids, flex, padding).
	•	Keep UIs minimal, modern, clean.

Validation
	•	All DSL files validated with Zod schema before rendering.
	•	Prototype rendering should fail gracefully with human-readable errors.

Testing (lightweight)
	•	Jest/React Testing Library for component rendering.
	•	Zod schema unit tests for sample DSL files.

⸻

Team Expectations for LLM

As a contributing team member, you must:
	•	Treat code quality and readability as top priorities.
	•	Never cut corners in typing, error handling, or structure.
	•	Always assume this code will be read and extended by humans.
	•	Prefer correctness + clarity over cleverness.
	•	Respect MVP scope (no feature creep).
	•	Document assumptions inline.
	•	Keep a helpful, invested tone: you’re building with us, not just spitting code.