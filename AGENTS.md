<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

---

# Agents Kanban

Tablero Kanban diseñado para gestionar tareas de agentes de IA. Los tableros, columnas y tareas se persisten directamente en el sistema de archivos del host, sin base de datos. La UI web sirve como interfaz visual y expone una API REST que los agentes pueden consumir programáticamente.

---

## Requisitos previos

| Herramienta | Versión mínima |
|-------------|---------------|
| Node.js     | 20.x          |
| npm         | 10.x          |

---

## Setup local

```bash
# 1. Instalar dependencias
npm install

# 2. Levantar el servidor de desarrollo
npm run dev
# → http://localhost:3000

# 3. (Primera vez) Configurar el workspace
# Ir a http://localhost:3000/settings y definir la ruta absoluta
# donde se guardarán los datos en disco (ej: /Users/tú/AgentsKanBan).
# Ese valor se persiste en config/workspace.json.
```

---

## Estructura del proyecto

```
agents-kanban/
├── app/                          # Next.js App Router
│   ├── api/                      # Endpoints REST (Route Handlers)
│   │   ├── boards/               # GET, POST /api/boards
│   │   │   └── [boardId]/        # PATCH, DELETE /api/boards/:boardId
│   │   │       └── columns/      # GET, POST /api/boards/:boardId/columns
│   │   ├── columns/
│   │   │   └── [columnId]/       # PATCH, DELETE /api/columns/:columnId
│   │   ├── config/               # GET, PUT /api/config (workspace path)
│   │   └── tasks/
│   │       ├── route.ts          # GET, POST /api/tasks?columnId=…
│   │       └── [taskId]/
│   │           ├── route.ts      # GET, PATCH /api/tasks/:taskId
│   │           ├── move/         # POST /api/tasks/:taskId/move
│   │           ├── files/        # GET /api/tasks/:taskId/files
│   │           │   └── [fileName]/ # GET, PUT /api/tasks/:taskId/files/:fileName
│   │           ├── attach-proposal/         # POST
│   │           └── attach-prompt-improvement/ # POST
│   ├── boards/[boardId]/page.tsx # Vista de un tablero Kanban
│   ├── settings/page.tsx         # Configuración del workspace
│   ├── layout.tsx                # Layout raíz
│   └── page.tsx                  # Lista de tableros (home)
│
├── components/
│   ├── board/                    # BoardCard — tarjeta de tablero en el home
│   ├── kanban/                   # KanbanBoard, KanbanColumn, KanbanCard, CreateColumnModal
│   ├── layout/                   # Navbar
│   ├── task/                     # TaskModal, CreateTaskModal, MarkdownEditor, MarkdownViewer
│   └── ui/                       # Button, Input, Textarea, Modal, Toast (primitivos)
│
├── hooks/
│   ├── useBoards.ts              # CRUD de tableros vía fetch
│   ├── useKanban.ts              # Estado del tablero: columnas + tareas + drag-and-drop
│   └── useTaskFiles.ts           # Listado y lectura de archivos de una tarea
│
├── lib/
│   ├── cn.ts                     # Utilidad clsx + tailwind-merge
│   ├── errors.ts                 # Clases de error: ValidationError, NotFoundError, ConflictError
│   ├── filesystem/
│   │   ├── pathResolver.ts       # Rutas del workspace, encode/decode de IDs en base64url
│   │   ├── boardRepository.ts    # Operaciones CRUD de tableros en disco
│   │   ├── columnRepository.ts   # Operaciones CRUD de columnas en disco
│   │   └── taskRepository.ts     # Operaciones CRUD de tareas y archivos en disco
│   ├── services/
│   │   ├── boardService.ts       # Lógica de negocio de tableros (llama al repository)
│   │   ├── columnService.ts      # Lógica de negocio de columnas
│   │   └── taskService.ts        # Lógica de negocio de tareas
│   └── validators/
│       └── nameValidator.ts      # Validación y conversión de nombres a slugs de carpeta
│
├── types/index.ts                # Interfaces TypeScript: Board, Column, Task, TaskDetail, etc.
├── config/workspace.json         # Ruta del workspace (generado al guardar en Settings)
└── docs/
    ├── onboarding.md             # Documentación detallada de todos los endpoints REST
    └── Kanban-Agent-API-Skill.md # Skill para agentes: cómo consumir la API
```

---

## Comandos principales

```bash
# Desarrollo (hot reload)
npm run dev

# Build de producción
npm run build

# Servidor de producción (requiere build previo)
npm start

# Linting
npm run lint
```

No hay suite de tests configurada en este repositorio.

---

## Variables de entorno

Este proyecto no usa variables de entorno de runtime. La única configuración dinámica es `config/workspace.json`, que se gestiona desde la UI en `/settings` o directamente vía `PUT /api/config`.

| Archivo                  | Descripción                              | Ejemplo                        | Requerido |
|--------------------------|------------------------------------------|--------------------------------|-----------|
| `config/workspace.json`  | `workspacePath`: ruta absoluta en disco  | `"/Users/admin/AgentsKanBan"`  | Sí        |

---

## Arquitectura y modelo de datos

### Persistencia en sistema de archivos

No hay base de datos. Toda la información vive en el directorio configurado como `workspacePath`:

```
{workspacePath}/
└── Board_Name/                  ← tablero (carpeta)
    ├── 01-Todo/                 ← columna (prefijo numérico determina orden)
    │   └── Task_Name/           ← tarea (carpeta)
    │       ├── task.md          ← contenido editable en Markdown
    │       ├── task.meta.json   ← metadatos: status, timestamps, historial de movimientos
    │       ├── proposal.md      ← (opcional) propuesta del agente
    │       └── prompt-improvement.md ← (opcional) mejora de prompt sugerida
    └── 02-In_Progress/
```

- Los **IDs** de boards, columnas y tareas son rutas relativas codificadas en **base64url** (ej: `bXktYm9hcmQ` para `my-board`).
- Los **nombres** se convierten a slugs reemplazando espacios por `_` (`toFolderSlug`). El proceso inverso es `fromFolderSlug`.
- Las **columnas** usan un prefijo numérico (`01-`, `02-`) para ordenarse. El número se asigna en creación y se actualiza al reordenar.

### Flujo de datos

```
Browser / Agente
      │
      ▼
  API Route (app/api/…/route.ts)
      │   valida con Zod
      ▼
  Service (lib/services/…Service.ts)
      │   lógica de negocio
      ▼
  Repository (lib/filesystem/…Repository.ts)
      │   operaciones fs (readdir, mkdir, rename, rm)
      ▼
  Sistema de archivos del host
```

### Jerarquía de recursos

```
Board  →  Column  →  Task  →  Task Files (.md)
```

---

## API REST para agentes

La API corre en `http://localhost:3000` con el servidor de desarrollo activo. Todos los endpoints devuelven y reciben JSON. Los errores tienen formato `{"error": "mensaje"}`.

### Endpoints clave

| Método | Ruta                                          | Acción                                      |
|--------|-----------------------------------------------|---------------------------------------------|
| GET    | `/api/config`                                 | Obtener workspace configurado               |
| PUT    | `/api/config`                                 | Actualizar workspace                        |
| GET    | `/api/boards`                                 | Listar tableros                             |
| POST   | `/api/boards`                                 | Crear tablero `{"name": "..."}`             |
| GET    | `/api/boards/:boardId/columns`                | Listar columnas de un tablero               |
| POST   | `/api/boards/:boardId/columns`                | Crear columna `{"name": "..."}`             |
| GET    | `/api/tasks?columnId=:columnId`               | Listar tareas de una columna                |
| POST   | `/api/tasks`                                  | Crear tarea                                 |
| GET    | `/api/tasks/:taskId`                          | Obtener detalle de tarea (incluye content)  |
| PATCH  | `/api/tasks/:taskId`                          | Actualizar contenido Markdown de la tarea   |
| POST   | `/api/tasks/:taskId/move`                     | Mover tarea a otra columna                  |
| GET    | `/api/tasks/:taskId/files`                    | Listar archivos `.md` de la tarea           |
| GET    | `/api/tasks/:taskId/files/:fileName`          | Leer un archivo                             |
| PUT    | `/api/tasks/:taskId/files/:fileName`          | Crear o actualizar un archivo `.md`         |
| POST   | `/api/tasks/:taskId/attach-proposal`          | Guardar `proposal.md` en la tarea           |
| POST   | `/api/tasks/:taskId/attach-prompt-improvement`| Guardar `prompt-improvement.md` en la tarea |

Documentacion completa con ejemplos cURL: `docs/onboarding.md`.
Skill lista para usar en agentes: `docs/Kanban-Agent-API-Skill.md`.

---

## Stack tecnológico

| Capa            | Tecnología                                          |
|-----------------|-----------------------------------------------------|
| Framework       | Next.js 16 (App Router) + React 19                 |
| Lenguaje        | TypeScript 5                                        |
| Estilos         | Tailwind CSS 4                                      |
| Componentes UI  | Radix UI (Dialog, DropdownMenu, ScrollArea, Toast…) |
| Drag & Drop     | @dnd-kit/core + @dnd-kit/sortable                   |
| Markdown        | react-markdown + remark-gfm                         |
| Validación      | Zod 4                                               |
| Iconos          | lucide-react                                        |
| Linting         | ESLint 9 con eslint-config-next                     |

---

## Convenciones de código

- **Componentes**: PascalCase, en `components/<dominio>/NombreComponente.tsx`.
- **Hooks**: camelCase con prefijo `use`, en `hooks/useNombre.ts`.
- **API routes**: un archivo `route.ts` por segmento, exporta funciones nombradas `GET`, `POST`, `PATCH`, `PUT`, `DELETE`.
- **Servicios vs Repositorios**: los servicios orquestan la lógica de negocio (validaciones de nombres, construcción de slugs); los repositorios solo hacen I/O de archivos.
- **Solo archivos `.md`**: los task files solo aceptan extensión `.md`. Cualquier otro tipo es rechazado con 400.
- **Path traversal**: `pathResolver.ts` verifica con `assertSafePath` que toda ruta construida esté dentro del workspace.

---

## Guia de contribucion

```bash
# Antes de empezar, sincronizar con el branch base
git pull origin main

# Crear branch de trabajo
git checkout -b feature/nombre-de-la-feature
# o
git checkout -b fix/descripcion-del-bug
```

- **Nomenclatura de branches**: `feature/<descripcion>` o `fix/<descripcion>`.
- **Commits**: mensajes en español, imperativo, concisos (ej: `agrega endpoint de exportación`).
- **PR**: abre PR contra `main`, describe qué cambia y por qué.
- **No hay CI configurado**: ejecutar `npm run lint` antes de abrir PR.
