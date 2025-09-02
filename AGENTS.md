# Repository Guidelines

THe goal of the project is to make a Product for this case## Product: Speqq
**Domain:** Developer Tools / Productivity  
**Version:** 1.0  
**Owner:** Product Team

## About
Speqq is a DSL (Domain Specific Language) that allows Product Managers to write PRDs in a natural format that automatically generates interactive prototypes.

## Problem
- Product Managers spend hours writing PRDs without being able to visually see their design to iterate. 
- Product Managers struggle to easily understand their product and what it does without lot of knowledge and time. Often having to go to people wit longer tenure and causing delays
- Requirements as a single sour drift from the original vision. PMs can't quickly test ideas or iterate on flows. PMs often spend time making brand new PRDs for existing features and trying to uderstand the current ladscape 

## Solution  
Provide a natural language DSL where PMs write PRDs that automatically compile to interactive prototypes. Real-time preview ensures requirements match implementation.

## Goals
- Product Manager can write a PRD. The Tool will make a Speqq from the PRD and mantain an internal Documentation for the product.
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

Solution
- A web UI that allows the user to write a PRD and get a working prototype that allows the PM to iterate on their idea and produces a final speqq.
- For example. I am working on this a PRD to build a mobile app for sleep tracking. I want to write the PRD and get a nice wireframe or prototype to test out the User experince, And when I am done. When the feature is made and launched, I want a clear repo of the product speqqs that is organized and easy to navidate. Like a codebase for Feaures and Product Managers. 

## Project Structure & Module Organization
- `app/`: Next.js App Router entry (`page.tsx`, `layout.tsx`, API under `app/api`).
- `components/`: React UI components (PascalCase, client interactivity where needed). Example: `components/PrototypeRenderer.tsx`.
- `lib/`: Core engine (parsers, spec builder, types) and tests in `lib/__tests__`. Key files: `hierarchical-parser.ts`, `simple-parser.ts`, `prototype-builder.ts`, `types.ts`.
- `docs/`: Language and design docs (see `docs/Hierarchical-PRD-Language.md`).
- `examples/`: YAML PRDs used by tests and manual verification.
- `public/`, `data/`: Static assets and sample/template data.
- Path alias: `@/` maps to repo root in TS/Jest (`tsconfig.json`, `jest.config.js`).

## Build, Test, and Development Commands
- `npm install`: Install dependencies.
- `npm run dev`: Start Next.js dev server at `http://localhost:3000`.
- `npm run build`: Production build; `npm start`: serve built app.
- `npm test`: Run Jest + RTL tests; `npm run test:watch` for watch mode.
- `npx tsc --noEmit`: Type-check with strict settings.

## Coding Style & Naming Conventions
- TypeScript strict; avoid `any`. Functional React components only.
- Indentation: 2 spaces. Filenames: `*.ts`/`*.tsx`. Components in PascalCase; variables/functions in `camelCase`.
- Next.js App Router conventions: `page.tsx`, `layout.tsx`; prefer Server Components, add `"use client"` only when necessary.
- Styling: Tailwind (see `app/globals.css`). Keep UI minimal and consistent.
- Extend DSL/components via `lib/component-library.ts` and `lib/types.ts`; update docs in `/docs` when changing syntax or behavior.
- Read `CLAUDE.md` for product principles and scope guardrails.

## Testing Guidelines
- Frameworks: Jest + React Testing Library (`jest-environment-jsdom`).
- Locations: `lib/__tests__` or co-located `*.test.ts(x)`; match patterns in `jest.config.js`.
- Preference: end-to-end component flows with minimal mocking (see `prototype-integration.test.tsx`).
- Run `npm test` before PRs; optional coverage via `jest --coverage`.

## Commit & Pull Request Guidelines
- Commits: follow Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:`). Example: `feat: add navigation to PrototypeRenderer`.
- PRs: clear description, rationale, linked issues; screenshots/GIFs for UI changes; note affected docs/examples; all tests passing.
- Scope: keep changes focused; update `/docs` and `examples/` when DSL or behavior changes.

## Architecture Overview
- Flow: YAML PRD (`examples/`) → parsers (`lib/*parser*.ts`) → spec → builder (`lib/prototype-builder*.ts`) → UI (`components/PrototypeRenderer.tsx`). Aim for deterministic, validated transforms.
