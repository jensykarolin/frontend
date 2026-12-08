# Accessible Components Playground

A learning project that builds three interactive components from scratch in React and TypeScript: a modal dialog, tabs and a disclosure. Each follows its [W3C ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/) pattern, and none uses a component library.

## Why this project

AI assistants generate components quickly, including inaccessible ones. Building these by hand develops the knowledge needed to review generated code.

## Components

| Component | Keyboard support | Accessibility features |
| --- | --- | --- |
| **Modal dialog** (`src/components/Modal.tsx`) | Tab and Shift+Tab stay inside; Escape closes | `role="dialog"`, `aria-modal`, labelled title and description, initial focus, focus returned on close, inert background, scroll lock |
| **Tabs** (`src/components/Tabs.tsx`) | Left and Right arrows (wrapping), Home, End | `tablist`, `tab` and `tabpanel` roles, `aria-selected`, roving `tabindex`, automatic activation |
| **Disclosure** (`src/components/Disclosure.tsx`) | Enter and Space | Native button inside a heading, `aria-expanded`, `aria-controls`, hidden content when collapsed |

The demo page also includes a keyboard reference, an implementation guide and a manual testing checklist that is saved in the browser.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS 4 and Lucide icons.

## Getting started

```bash
npm install --legacy-peer-deps
npm run dev
```

Open http://localhost:3000.

`--legacy-peer-deps` is needed because the project's `esbuild` version conflicts with the one Vite expects.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Type-check with TypeScript |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |

## Project structure

```
src/
  components/
    Disclosure.tsx
    Modal.tsx
    Tabs.tsx
  App.tsx        Demo page and testing checklist
  main.tsx       Entry point
  index.css      Global styles
```

## Status

- The three components are implemented.
- The shadcn/ui Dialog and Tabs comparison is still to be completed.
