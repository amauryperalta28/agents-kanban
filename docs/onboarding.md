# API Documentation - Agents Kanban

## Tabla de Contenidos

1. [Configuración](#configuración)
2. [Boards (Tableros)](#boards-tableros)
3. [Columns (Columnas)](#columns-columnas)
4. [Tasks (Tareas)](#tasks-tareas)
5. [Task Files (Archivos de Tareas)](#task-files-archivos-de-tareas)
6. [Flujos Comunes](#flujos-comunes)

---

## Configuración

### GET /api/config

**Descripción:** Obtiene la configuración actual del workspace.

**Ejemplo cURL:**
```bash
curl -X GET 'http://localhost:3000/api/config'
```

**Respuesta exitosa (200):**
```json
{
  "workspacePath": "/path/to/workspace"
}
```

**Posibles errores:**
- 500: Error interno del servidor

---

### PUT /api/config

**Descripción:** Actualiza la configuración del workspace.

**Body (JSON):**
```json
{
  "workspacePath": "/path/to/workspace"
}
```

**Ejemplo cURL:**
```bash
curl -X PUT 'http://localhost:3000/api/config' \
  -H 'Content-Type: application/json' \
  -d '{
    "workspacePath": "/Users/admin/my-workspace"
  }'
```

**Respuesta exitosa (200):**
```json
{
  "workspacePath": "/Users/admin/my-workspace"
}
```

**Posibles errores:**
- 400: Datos de entrada inválidos
- 500: Error interno del servidor

---

## Boards (Tableros)

### GET /api/boards

**Descripción:** Lista todos los tableros disponibles.

**Ejemplo cURL:**
```bash
curl -X GET 'http://localhost:3000/api/boards'
```

**Respuesta exitosa (200):**
```json
[
  {
    "id": "board-123",
    "name": "Mi Tablero",
    "createdAt": "2026-05-13T18:00:00.000Z"
  }
]
```

**Posibles errores:**
- 500: Error interno del servidor

---

### POST /api/boards

**Descripción:** Crea un nuevo tablero.

**Body (JSON):**
```json
{
  "name": "Nombre del tablero"
}
```

**Ejemplo cURL:**
```bash
curl -X POST 'http://localhost:3000/api/boards' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Proyecto Alpha"
  }'
```

**Respuesta exitosa (201):**
```json
{
  "id": "board-456",
  "name": "Proyecto Alpha",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

**Posibles errores:**
- 400: Nombre inválido o vacío
- 500: Error interno del servidor

---

### PATCH /api/boards/[boardId]

**Descripción:** Renombra un tablero existente.

**Parámetros de ruta:**
- `boardId`: ID del tablero a renombrar

**Body (JSON):**
```json
{
  "name": "Nuevo nombre"
}
```

**Ejemplo cURL:**
```bash
curl -X PATCH 'http://localhost:3000/api/boards/board-456' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Proyecto Alpha Actualizado"
  }'
```

**Respuesta exitosa (200):**
```json
{
  "id": "board-456",
  "name": "Proyecto Alpha Actualizado",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

**Posibles errores:**
- 400: Nombre inválido o vacío
- 404: Tablero no encontrado
- 500: Error interno del servidor

---

### DELETE /api/boards/[boardId]

**Descripción:** Elimina un tablero y todo su contenido.

**Parámetros de ruta:**
- `boardId`: ID del tablero a eliminar

**Ejemplo cURL:**
```bash
curl -X DELETE 'http://localhost:3000/api/boards/board-456'
```

**Respuesta exitosa (204):**
Sin contenido

**Posibles errores:**
- 404: Tablero no encontrado
- 500: Error interno del servidor

---

## Columns (Columnas)

### GET /api/boards/[boardId]/columns

**Descripción:** Lista todas las columnas de un tablero específico.

**Parámetros de ruta:**
- `boardId`: ID del tablero

**Ejemplo cURL:**
```bash
curl -X GET 'http://localhost:3000/api/boards/board-456/columns'
```

**Respuesta exitosa (200):**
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

**Posibles errores:**
- 404: Tablero no encontrado
- 500: Error interno del servidor

---

### POST /api/boards/[boardId]/columns

**Descripción:** Crea una nueva columna en un tablero.

**Parámetros de ruta:**
- `boardId`: ID del tablero

**Body (JSON):**
```json
{
  "name": "Nombre de la columna"
}
```

**Ejemplo cURL:**
```bash
curl -X POST 'http://localhost:3000/api/boards/board-456/columns' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Done"
  }'
```

**Respuesta exitosa (201):**
```json
{
  "id": "column-125",
  "name": "Done",
  "boardId": "board-456",
  "order": 2
}
```

**Posibles errores:**
- 400: Nombre inválido o vacío
- 404: Tablero no encontrado
- 500: Error interno del servidor

---

### PATCH /api/columns/[columnId]

**Descripción:** Actualiza una columna. Permite renombrar o reordenar columnas.

**Parámetros de ruta:**
- `columnId`: ID de la columna

**Body (JSON) - Para renombrar:**
```json
{
  "name": "Nuevo nombre"
}
```

**Body (JSON) - Para reordenar:**
```json
{
  "boardId": "board-456",
  "orderedColumnIds": ["column-124", "column-123", "column-125"]
}
```

**Ejemplo cURL - Renombrar:**
```bash
curl -X PATCH 'http://localhost:3000/api/columns/column-125' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "Completed"
  }'
```

**Ejemplo cURL - Reordenar:**
```bash
curl -X PATCH 'http://localhost:3000/api/columns/column-125' \
  -H 'Content-Type: application/json' \
  -d '{
    "boardId": "board-456",
    "orderedColumnIds": ["column-124", "column-123", "column-125"]
  }'
```

**Respuesta exitosa (200) - Renombrar:**
```json
{
  "id": "column-125",
  "name": "Completed",
  "boardId": "board-456",
  "order": 2
}
```

**Respuesta exitosa (200) - Reordenar:**
```json
[
  {
    "id": "column-124",
    "name": "In Progress",
    "boardId": "board-456",
    "order": 0
  },
  {
    "id": "column-123",
    "name": "To Do",
    "boardId": "board-456",
    "order": 1
  },
  {
    "id": "column-125",
    "name": "Completed",
    "boardId": "board-456",
    "order": 2
  }
]
```

**Posibles errores:**
- 400: Datos inválidos o campos de actualización no válidos
- 404: Columna no encontrada
- 500: Error interno del servidor

---

### DELETE /api/columns/[columnId]

**Descripción:** Elimina una columna y todas sus tareas.

**Parámetros de ruta:**
- `columnId`: ID de la columna a eliminar

**Ejemplo cURL:**
```bash
curl -X DELETE 'http://localhost:3000/api/columns/column-125'
```

**Respuesta exitosa (204):**
Sin contenido

**Posibles errores:**
- 404: Columna no encontrada
- 500: Error interno del servidor

---

## Tasks (Tareas)

### GET /api/tasks

**Descripción:** Lista todas las tareas de una columna específica.

**Query parameters:**
- `columnId`: ID de la columna (requerido)

**Ejemplo cURL:**
```bash
curl -X GET 'http://localhost:3000/api/tasks?columnId=column-123'
```

**Respuesta exitosa (200):**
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

**Posibles errores:**
- 400: Falta el parámetro columnId
- 404: Columna no encontrada
- 500: Error interno del servidor

---

### POST /api/tasks

**Descripción:** Crea una nueva tarea en una columna.

**Body (JSON):**
```json
{
  "columnId": "column-123",
  "name": "Nombre de la tarea",
  "description": "Descripción opcional",
  "prompt": "Prompt opcional para agentes"
}
```

**Ejemplo cURL:**
```bash
curl -X POST 'http://localhost:3000/api/tasks' \
  -H 'Content-Type: application/json' \
  -d '{
    "columnId": "column-123",
    "name": "Crear documentación API",
    "description": "Documentar todos los endpoints",
    "prompt": "Genera documentación completa con ejemplos cURL"
  }'
```

**Respuesta exitosa (201):**
```json
{
  "id": "task-002",
  "name": "Crear documentación API",
  "description": "Documentar todos los endpoints",
  "prompt": "Genera documentación completa con ejemplos cURL",
  "columnId": "column-123",
  "content": "",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

**Posibles errores:**
- 400: Datos inválidos (nombre o columnId vacíos)
- 404: Columna no encontrada
- 500: Error interno del servidor

---

### GET /api/tasks/[taskId]

**Descripción:** Obtiene los detalles de una tarea específica.

**Parámetros de ruta:**
- `taskId`: ID de la tarea

**Ejemplo cURL:**
```bash
curl -X GET 'http://localhost:3000/api/tasks/task-002'
```

**Respuesta exitosa (200):**
```json
{
  "id": "task-002",
  "name": "Crear documentación API",
  "description": "Documentar todos los endpoints",
  "prompt": "Genera documentación completa con ejemplos cURL",
  "columnId": "column-123",
  "content": "# Contenido markdown actualizado",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

**Posibles errores:**
- 404: Tarea no encontrada
- 500: Error interno del servidor

---

### PATCH /api/tasks/[taskId]

**Descripción:** Actualiza el contenido markdown de una tarea.

**Parámetros de ruta:**
- `taskId`: ID de la tarea

**Body (JSON):**
```json
{
  "content": "Nuevo contenido en markdown"
}
```

**Ejemplo cURL:**
```bash
curl -X PATCH 'http://localhost:3000/api/tasks/task-002' \
  -H 'Content-Type: application/json' \
  -d '{
    "content": "# Documentación Actualizada\n\nNuevo contenido..."
  }'
```

**Respuesta exitosa (200):**
```json
{
  "id": "task-002",
  "name": "Crear documentación API",
  "description": "Documentar todos los endpoints",
  "prompt": "Genera documentación completa con ejemplos cURL",
  "columnId": "column-123",
  "content": "# Documentación Actualizada\n\nNuevo contenido...",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

**Posibles errores:**
- 400: Contenido inválido
- 404: Tarea no encontrada
- 500: Error interno del servidor

---

### POST /api/tasks/[taskId]/move

**Descripción:** Mueve una tarea a otra columna.

**Parámetros de ruta:**
- `taskId`: ID de la tarea a mover

**Body (JSON):**
```json
{
  "toColumnId": "column-124"
}
```

**Ejemplo cURL:**
```bash
curl -X POST 'http://localhost:3000/api/tasks/task-002/move' \
  -H 'Content-Type: application/json' \
  -d '{
    "toColumnId": "column-124"
  }'
```

**Respuesta exitosa (200):**
```json
{
  "id": "task-002",
  "name": "Crear documentación API",
  "description": "Documentar todos los endpoints",
  "prompt": "Genera documentación completa con ejemplos cURL",
  "columnId": "column-124",
  "content": "# Documentación Actualizada\n\nNuevo contenido...",
  "createdAt": "2026-05-13T18:00:00.000Z"
}
```

**Posibles errores:**
- 400: toColumnId inválido o vacío
- 404: Tarea o columna de destino no encontrada
- 500: Error interno del servidor

---

## Task Files (Archivos de Tareas)

### GET /api/tasks/[taskId]/files

**Descripción:** Lista todos los archivos asociados a una tarea.

**Parámetros de ruta:**
- `taskId`: ID de la tarea

**Ejemplo cURL:**
```bash
curl -X GET 'http://localhost:3000/api/tasks/task-002/files'
```

**Respuesta exitosa (200):**
```json
[
  "notes.md",
  "code-snippet.js",
  "diagram.svg"
]
```

**Posibles errores:**
- 404: Tarea no encontrada
- 500: Error interno del servidor

---

### GET /api/tasks/[taskId]/files/[fileName]

**Descripción:** Lee el contenido de un archivo específico de una tarea.

**Parámetros de ruta:**
- `taskId`: ID de la tarea
- `fileName`: Nombre del archivo

**Ejemplo cURL:**
```bash
curl -X GET 'http://localhost:3000/api/tasks/task-002/files/notes.md'
```

**Respuesta exitosa (200):**
```json
{
  "content": "# Notas\n\nContenido del archivo..."
}
```

**Posibles errores:**
- 404: Tarea o archivo no encontrado
- 500: Error interno del servidor

---

### PUT /api/tasks/[taskId]/files/[fileName]

**Descripción:** Crea o actualiza un archivo en una tarea.

**Parámetros de ruta:**
- `taskId`: ID de la tarea
- `fileName`: Nombre del archivo

**Body (JSON):**
```json
{
  "content": "Contenido del archivo"
}
```

**Ejemplo cURL:**
```bash
curl -X PUT 'http://localhost:3000/api/tasks/task-002/files/notes.md' \
  -H 'Content-Type: application/json' \
  -d '{
    "content": "# Notas Actualizadas\n\nNuevo contenido del archivo..."
  }'
```

**Respuesta exitosa (200):**
```json
{
  "ok": true
}
```

**Posibles errores:**
- 400: Contenido inválido
- 404: Tarea no encontrada
- 500: Error interno del servidor

---

### POST /api/tasks/[taskId]/attach-proposal

**Descripción:** Permite a un agente attachar un archivo de propuesta de la tarea a realizar. El archivo se guarda como `proposal.md` en la carpeta de la tarea. Debe incluir el checklist de pasos a seguir y el preview del código a modificar o agregar.

**Parámetros de ruta:**
- `taskId`: ID de la tarea

**Body (JSON):**
```json
{
  "content": "Contenido de la propuesta"
}
```

**Ejemplo cURL:**
```bash
curl -X POST 'http://localhost:3000/api/tasks/task-002/attach-proposal' \
  -H 'Content-Type: application/json' \
  -d '{
    "content": "# Propuesta\n\n## Checklist\n- [ ] Paso 1\n- [ ] Paso 2\n\n## Preview del código\n```ts\n// código a agregar\n```"
  }'
```

**Respuesta exitosa (201):**
```json
{
  "ok": true,
  "fileName": "proposal.md"
}
```

**Posibles errores:**
- 400: Contenido inválido
- 404: Tarea no encontrada
- 500: Error interno del servidor

---

### POST /api/tasks/[taskId]/attach-prompt-improvement

**Descripción:** Permite a un agente attachar un archivo de mejora del prompt a una tarea. El archivo se guarda como `prompt-improvement.md` en la carpeta de la tarea.

**Parámetros de ruta:**
- `taskId`: ID de la tarea

**Body (JSON):**
```json
{
  "content": "Contenido de la mejora del prompt"
}
```

**Ejemplo cURL:**
```bash
curl -X POST 'http://localhost:3000/api/tasks/task-002/attach-prompt-improvement' \
  -H 'Content-Type: application/json' \
  -d '{
    "content": "# Mejora del Prompt\n\nSugerencias para mejorar el prompt de esta tarea..."
  }'
```

**Respuesta exitosa (201):**
```json
{
  "ok": true,
  "fileName": "prompt-improvement.md"
}
```

**Posibles errores:**
- 400: Contenido inválido
- 404: Tarea no encontrada
- 500: Error interno del servidor

---

## Flujos Comunes

### 1. Crear un tablero Kanban completo

```bash
# 1. Crear tablero
curl -X POST 'http://localhost:3000/api/boards' \
  -H 'Content-Type: application/json' \
  -d '{"name": "Proyecto Alpha"}'
# Respuesta: {"id": "board-456", ...}

# 2. Crear columnas
curl -X POST 'http://localhost:3000/api/boards/board-456/columns' \
  -H 'Content-Type: application/json' \
  -d '{"name": "To Do"}'
# Respuesta: {"id": "column-123", ...}

curl -X POST 'http://localhost:3000/api/boards/board-456/columns' \
  -H 'Content-Type: application/json' \
  -d '{"name": "In Progress"}'
# Respuesta: {"id": "column-124", ...}

curl -X POST 'http://localhost:3000/api/boards/board-456/columns' \
  -H 'Content-Type: application/json' \
  -d '{"name": "Done"}'
# Respuesta: {"id": "column-125", ...}

# 3. Crear tarea
curl -X POST 'http://localhost:3000/api/tasks' \
  -H 'Content-Type: application/json' \
  -d '{
    "columnId": "column-123",
    "name": "Implementar login",
    "description": "Sistema de autenticación",
    "prompt": "Crear sistema de login con JWT"
  }'
```

### 2. Mover una tarea a través del flujo

```bash
# 1. Listar tareas en "To Do"
curl -X GET 'http://localhost:3000/api/tasks?columnId=column-123'

# 2. Mover tarea a "In Progress"
curl -X POST 'http://localhost:3000/api/tasks/task-001/move' \
  -H 'Content-Type: application/json' \
  -d '{"toColumnId": "column-124"}'

# 3. Actualizar contenido de la tarea
curl -X PATCH 'http://localhost:3000/api/tasks/task-001' \
  -H 'Content-Type: application/json' \
  -d '{"content": "# Progreso\n\n- [x] Diseño completado\n- [ ] Implementación"}'

# 4. Mover tarea a "Done"
curl -X POST 'http://localhost:3000/api/tasks/task-001/move' \
  -H 'Content-Type: application/json' \
  -d '{"toColumnId": "column-125"}'
```

### 3. Gestionar archivos de una tarea

```bash
# 1. Crear archivo de código
curl -X PUT 'http://localhost:3000/api/tasks/task-001/files/auth.js' \
  -H 'Content-Type: application/json' \
  -d '{
    "content": "export const login = async (credentials) => { ... }"
  }'

# 2. Crear archivo de notas
curl -X PUT 'http://localhost:3000/api/tasks/task-001/files/notes.md' \
  -H 'Content-Type: application/json' \
  -d '{
    "content": "# Notas de implementación\n\nUsar bcrypt para passwords"
  }'

# 3. Listar todos los archivos
curl -X GET 'http://localhost:3000/api/tasks/task-001/files'

# 4. Leer un archivo específico
curl -X GET 'http://localhost:3000/api/tasks/task-001/files/auth.js'
```

---

## Notas Importantes

- **Base URL**: Todos los ejemplos usan `http://localhost:3000` como base. Ajusta según tu entorno.
- **Content-Type**: Siempre incluye el header `Content-Type: application/json` en peticiones con body.
- **IDs**: Los IDs son generados automáticamente por el sistema y deben usarse tal como se devuelven.
- **Validación**: Todos los endpoints validan los datos de entrada usando Zod schemas.
- **Errores**: Todos los errores devuelven un objeto JSON con formato `{"error": "mensaje"}`.
