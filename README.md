# Speqq-DSL

A domain-specific language for Product Managers to write requirements that automatically generate working prototypes.

## Features

- Write requirements in natural language
- Automatic prototype generation  
- Interactive navigation between screens
- Live editing with syntax highlighting
- No coding required

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Language Example

```yaml
feature: My App

global:
  - Sidebar: [Home, Settings, Profile]

screens:
  Home:
    - Text: Welcome to the app
    - Field: Email (required)
    - Button: Continue -> Settings
    
  Settings:
    - Toggle: Dark Mode
    - Dropdown: Language [English, Spanish, French]
    - Button: Save
```

## Documentation

See `/docs/Hierarchical-PRD-Language.md` for the complete language specification.
