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

## Cómo correr el proyecto

### Requisitos

- Node.js 20.x (20.9 o superior)
- npm 10.x

### Instalar dependencias

```bash
npm install
```

### Levantar en local

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). La primera vez, entra en [Settings](http://localhost:3000/settings) y define la ruta absoluta donde se guardarán los datos (ej: `/Users/you/workspace`).

## Cómo contribuir

1. Crea una rama desde `main` actualizado: `git switch main && git pull` y luego `git switch -c mi-cambio`.
2. Corre el proyecto con `npm install` y `npm run dev` (ver [Cómo correr el proyecto](#cómo-correr-el-proyecto)).
3. Revisa el código con `npm run lint`.
4. Publica la rama: `git push -u origin mi-cambio`.
5. Abre un Pull Request en GitHub contra `main`.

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
