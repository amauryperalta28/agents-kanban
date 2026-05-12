export interface Board {
  id: string;
  name: string;
  slug: string;
  columnCount: number;
}

export interface Column {
  id: string;
  name: string;
  slug: string;
  order: number;
  boardId: string;
  taskCount: number;
}

export interface MovementEntry {
  timestamp: string;
  from: string | null;
  to: string;
  action: 'created' | 'moved';
}

export interface TaskMeta {
  status: string;
  createdAt: string;
  updatedAt: string;
  movementHistory: MovementEntry[];
}

export interface Task {
  id: string;
  name: string;
  slug: string;
  columnId: string;
  boardId: string;
  meta: TaskMeta;
}

export interface TaskDetail extends Task {
  content: string;
}

export interface TaskFile {
  name: string;
  updatedAt: string;
}

export interface WorkspaceConfig {
  workspacePath: string;
}
