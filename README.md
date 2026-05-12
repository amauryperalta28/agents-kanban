# Agents Kanban

A Trello-style Kanban board for managing AI agent tasks, with **filesystem-based persistence** — no database required.

## Features

- **Boards** → folders on disk
- **Columns** → subfolders with numeric ordering (`01-Todo`, `02-In_Progress`)
- **Tasks** → subfolders with `task.md` (content) + `task.meta.json` (metadata)
- **Drag & Drop** between columns via dnd-kit
- **Markdown editor** with live preview
- **Movement history** tracked per task
- **Configurable workspace** directory from the UI

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), go to **Settings**, and set your workspace path (e.g. `/Users/you/workspace`).

## Filesystem Layout

```
{workspace}/
└── Board_Name/
    ├── 01-Todo/
    │   └── Task_Name/
    │       ├── task.md          ← editable content (title, description, prompt)
    │       ├── task.meta.json   ← metadata (status, dates, movement history)
    │       └── notes.md         ← additional files
    └── 02-In_Progress/
```

## Stack

- **Next.js 16** (App Router) — full-stack
- **Tailwind CSS v4** — styling
- **dnd-kit** — drag & drop
- **react-markdown** — markdown rendering
- **zod** — API validation
- Filesystem only — no database

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
