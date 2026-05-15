# Skill: Agents Kanban API

## Descripción
Esta skill permite a un agente interactuar con el API de Agents Kanban para gestionar tareas en tableros Kanban existentes. El agente puede listar tableros y columnas, crear y gestionar tareas, y trabajar con archivos asociados a las tareas.

## Base URL
`http://localhost:3000`

## Conceptos Clave

### Jerarquía de Recursos
1. **Board (Tablero)**: Contenedor principal de un proyecto
2. **Column (Columna)**: Etapa del flujo de trabajo (ej: "To Do", "In Progress", "Done")
3. **Task (Tarea)**: Unidad de trabajo dentro de una columna
4. **Task Files**: Archivos asociados a una tarea

### Flujo de Trabajo Típico
Board → Columns → Tasks → Task Files

---

## Configuración

### Obtener configuración actual
```http
GET /api/config
```

**Respuesta:**
```json
{
  "workspacePath": "/path/to/workspace"
}
```

### Actualizar workspace
```http
PUT /api/config
Content-Type: application/json

{
  "workspacePath": "/path/to/workspace"
}
```

---

## Boards (Tableros)

### Listar todos los tableros
```http
GET /api/boards
```

**Respuesta:**
```json
[
  {
    "id": "board-123",
    "name": "Mi Tablero",
    "createdAt": "2026-05-13T18:00:00.000Z"
  }
]
```

**Uso:** Obtén la lista de tableros disponibles para identificar en cuál trabajar

---

## Columns (Columnas)

### Listar columnas de un tablero
```http
GET /api/boards/{boardId}/columns
```

**Respuesta:**
```json
[
  {
    "id": "column-123",
    "name": "To Do",
    "boardId": "board-456",
    "order": 0
  },
  {
    "id": "column-124",
    "name": "In Progress",
    "boardId": "board-456",
    "order": 1
  }
]
```

**Uso:** Identifica las columnas disponibles y sus IDs para gestionar tareas

---

## Tasks (Tareas)

### Listar tareas de una columna
```http
GET /api/tasks?columnId={columnId}
```

**Respuesta:**
```json
[
  {
    "id": "task-001",
    "name": "Implementar feature X",
    "description": "Descripción de la tarea",
    "prompt": "Prompt para agentes",
    "columnId": "column-123",
    "content": "Contenido markdown de la tarea",
    "createdAt": "2026-05-13T18:00:00.000Z"
  }
]
```

**Nota:** El parámetro `columnId` es requerido

### Obtener detalles de una tarea
```http
GET /api/tasks/{taskId}
```

**Respuesta:**
```json
{
  "id": "task-002",
  "name": "Crear documentación API",
  "description": "Documentar todos los endpoints",
  "prompt": "Genera documentación completa con ejemplos",
  "columnId": "column-123",
  "content": "# Contenido markdown actualizado",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

### Crear una tarea
```http
POST /api/tasks
Content-Type: application/json

{
  "columnId": "column-123",
  "name": "Nombre de la tarea",
  "description": "Descripción opcional",
  "prompt": "Prompt opcional para agentes"
}
```

**Respuesta (201):**
```json
{
  "id": "task-002",
  "name": "Crear documentación API",
  "description": "Documentar todos los endpoints",
  "prompt": "Genera documentación completa",
  "columnId": "column-123",
  "content": "",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

**Validaciones:**
- `columnId` es requerido
- `name` es requerido y no puede estar vacío
- `description` y `prompt` son opcionales

### Actualizar contenido de una tarea
```http
PATCH /api/tasks/{taskId}
Content-Type: application/json

{
  "content": "Nuevo contenido en markdown"
}
```

**Respuesta (200):**
```json
{
  "id": "task-002",
  "name": "Crear documentación API",
  "description": "Documentar todos los endpoints",
  "prompt": "Genera documentación completa",
  "columnId": "column-123",
  "content": "# Documentación Actualizada\n\nNuevo contenido...",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

**Uso:** Actualiza el campo `content` que contiene markdown para documentar progreso o resultados

### Mover tarea a otra columna
```http
POST /api/tasks/{taskId}/move
Content-Type: application/json

{
  "toColumnId": "column-124"
}
```

**Respuesta (200):**
```json
{
  "id": "task-002",
  "name": "Crear documentación API",
  "description": "Documentar todos los endpoints",
  "prompt": "Genera documentación completa",
  "columnId": "column-124",
  "content": "# Documentación Actualizada",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

**Uso:** Cambia la tarea de columna (ej: de "To Do" a "In Progress" o "Done")

---

## Task Files (Archivos de Tareas)

### Listar archivos de una tarea
```http
GET /api/tasks/{taskId}/files
```

**Respuesta:**
```json
[
  "notes.md",
  "code-snippet.js",
  "diagram.svg"
]
```

### Leer contenido de un archivo
```http
GET /api/tasks/{taskId}/files/{fileName}
```

**Respuesta:**
```json
{
  "content": "# Notas\n\nContenido del archivo..."
}
```

### Crear o actualizar un archivo
```http
PUT /api/tasks/{taskId}/files/{fileName}
Content-Type: application/json

{
  "content": "Contenido del archivo"
}
```

**Respuesta (200):**
```json
{
  "ok": true
}
```

**Uso:** Permite guardar código, notas, diagramas u otros archivos relacionados con la tarea

### Adjuntar mejora de prompt
```http
POST /api/tasks/{taskId}/attach-prompt-improvement
Content-Type: application/json

{
  "content": "Contenido de la mejora del prompt"
}
```

**Respuesta (201):**
```json
{
  "ok": true,
  "fileName": "prompt-improvement.md"
}
```

**Uso:** Endpoint especializado para que agentes sugieran mejoras al prompt de una tarea. El archivo se guarda automáticamente como `prompt-improvement.md`

### Adjuntar propuesta de tarea
```http
POST /api/tasks/{taskId}/attach-proposal
Content-Type: application/json

{
  "content": "Contenido de la propuesta"
}
```

**Respuesta (201):**
```json
{
  "ok": true,
  "fileName": "proposal.md"
}
```

**Uso:** Endpoint especializado para que agentes adjunten una propuesta de solución antes de implementar. El archivo se guarda automáticamente como `proposal.md` y debe incluir el checklist de pasos y el preview del código a modificar o agregar

---

## Patrones de Uso para Agentes

### Patrón 1: Descubrir estructura del workspace
```
1. GET /api/boards → Listar tableros disponibles
2. GET /api/boards/{boardId}/columns → Listar columnas del tablero
3. GET /api/tasks?columnId={columnId} → Listar tareas pendientes
```

### Patrón 2: Procesar una tarea
```
1. GET /api/tasks?columnId={columnId} → Listar tareas pendientes
2. GET /api/tasks/{taskId} → Obtener detalles de la tarea
3. POST /api/tasks/{taskId}/move → Mover a "In Progress"
4. PATCH /api/tasks/{taskId} → Actualizar progreso
5. PUT /api/tasks/{taskId}/files/{fileName} → Guardar resultados
6. POST /api/tasks/{taskId}/move → Mover a "Done"
```

### Patrón 3: Documentar trabajo
```
1. GET /api/tasks/{taskId} → Obtener tarea actual
2. PUT /api/tasks/{taskId}/files/notes.md → Guardar notas
3. PUT /api/tasks/{taskId}/files/code.js → Guardar código
4. PATCH /api/tasks/{taskId} → Actualizar resumen en content
```

### Patrón 4: Mejorar prompts
```
1. GET /api/tasks/{taskId} → Leer tarea y su prompt
2. POST /api/tasks/{taskId}/attach-prompt-improvement → Sugerir mejora
```

### Patrón 5: Proponer solución antes de implementar
```
1. GET /api/tasks/{taskId} → Leer tarea y su prompt
2. POST /api/tasks/{taskId}/attach-proposal → Adjuntar propuesta con checklist y preview de código
3. (Esperar aprobación si aplica)
4. POST /api/tasks/{taskId}/move → Mover a "In Progress" tras aprobación
```

---

## Manejo de Errores

Todos los endpoints devuelven errores en formato JSON:
```json
{
  "error": "Mensaje descriptivo del error"
}
```

### Códigos de estado comunes:
- **200**: Operación exitosa
- **201**: Recurso creado exitosamente
- **400**: Datos de entrada inválidos
- **404**: Recurso no encontrado
- **500**: Error interno del servidor

---

## Consideraciones Importantes

1. **IDs**: Siempre usa los IDs exactos devueltos por el API
2. **Content-Type**: Incluye `Content-Type: application/json` en todas las peticiones con body
3. **Validación**: Todos los campos requeridos deben estar presentes
4. **Archivos**: Los nombres de archivo deben incluir extensión
5. **Markdown**: Los campos `content` soportan Markdown completo
6. **Persistencia**: Todos los datos se guardan en el filesystem del workspace configurado
7. **Workflow**: Primero lista boards y columns para identificar dónde trabajar

---

## Ejemplo Completo: Descubrir y Procesar una Tarea

```bash
# 1. Listar tableros disponibles
GET /api/boards
# → [{"id": "board-1", "name": "Mi Proyecto", ...}]

# 2. Listar columnas del tablero
GET /api/boards/board-1/columns
# → [{"id": "col-1", "name": "To Do", ...}, {"id": "col-2", "name": "Done", ...}]

# 3. Listar tareas pendientes
GET /api/tasks?columnId=col-1
# → [{"id": "task-1", "name": "Implementar login", ...}]

# 4. Obtener detalles de la tarea
GET /api/tasks/task-1
# → {"id": "task-1", "prompt": "Crear sistema de autenticación", ...}

# 5. Mover a "In Progress" (si existe esa columna)
POST /api/tasks/task-1/move
{"toColumnId": "col-2"}

# 6. Guardar resultado
PUT /api/tasks/task-1/files/auth.js
{"content": "export const login = () => {...}"}

# 7. Actualizar documentación
PATCH /api/tasks/task-1
{"content": "# Completado\n\nSistema de login implementado"}
```
