# CLAUDE.md

This file provides guidance for AI assistants working with this repository.

## Project Overview

This is the public profile site for Ahn Kyeong-chan, built with **React 18**, **Vite**, and **Tailwind CSS**.
It is laid out like an edit suite: a monitor shows the real screenshots of the project picked on an editing-style timeline (five role tracks), above a single expandable ledger of all projects. Light and dark themes are supported.

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS, PostCSS, Autoprefixer
- **Testing**: Vitest, Testing Library (jsdom)
- **Deployment**: GitHub Pages (`main` push triggers a public deploy)

## Project Structure

```
resume/
├── src/
│   ├── components/       # UI Components (Header, Intro, Monitor, CareerTimeline, Ledger, etc.)
│   ├── utils/            # Pure data logic (career.js) and its tests
│   ├── App.jsx           # Main application component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles and Tailwind directives
├── public/               # Static assets
├── data/                 # Data files (e.g., portfolio content)
├── dist/                 # Build output (generated)
└── [Config Files]        # vite.config.js, tailwind.config.js, etc.
```

## Development Commands

- **Start Dev Server**: `npm run dev` (runs on http://localhost:3000)
- **Run Tests**: `npm test`
- **Build for Production**: `npm run build`
- **Preview Build**: `npm run preview`
- **Deploy**: push to `main` (GitHub Actions). Work on a branch and merge after review.

## Key Components

- `utils/career.js`: Pure data logic (period parsing, role → track mapping, lane packing, tech index, filtering, intro split, monitor selection)
- `Header.jsx`: Top bar with name, section links and the theme toggle
- `Intro.jsx`: First sentence of the intro as the headline, titles, the three most recent projects, contact links
- `Monitor.jsx`: Shows the first screenshot of the selected project, with previous/next and a link to its ledger entry
- `Activities.jsx`: Awards, talks and articles list (`activities` in the data file)
- `CareerTimeline.jsx`: Five role tracks with project clips and a "today" playhead; clicking a clip puts that project on the monitor
- `Ledger.jsx` / `LedgerEntry.jsx`: Single project list with role filter buttons, entries expand in place with a screenshot gallery, each has a `#project_id` URL
- `ImageViewer.jsx`: Native `<dialog>` screenshot viewer
- `TechIndex.jsx`: Tech index aggregated from project data (usage-span bars for the most used), click to filter
- `Footer.jsx`: Contact
- `ThemeToggle.jsx`: Dark screen toggle
- `icons.jsx` / `layout.js`: Inline line icons and shared width/title classes

## Guidelines

- **Styling**: Use Tailwind CSS utility classes. Avoid inline styles or separate CSS files unless necessary for complex animations.
- **Components**: Functional components with Hooks.
- **Data**: Content should generally be managed in JSON files in `data/` or constants, rather than hardcoded in components, to facilitate updates.
- **Design**: Follow `docs/superpowers/specs/2026-12-31-edit-suite-redesign-design.md` (it amends the 2026-09-30 spec). Use only the color tokens in `src/index.css` (no Tailwind default colors), no shadows/gradients/glows, and no motion beyond what that spec lists (playhead sweep, 160ms color changes, monitor fade, chevron turn).
- **Logic**: Keep data logic in `src/utils/career.js` with tests; components only render.
