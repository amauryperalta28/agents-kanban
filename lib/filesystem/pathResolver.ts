import fs from 'fs';
import path from 'path';
import { WorkspaceConfig } from '@/types';
import { ValidationError } from '../errors';

const CONFIG_PATH = path.join(process.cwd(), 'config', 'workspace.json');

export function getWorkspaceConfig(): WorkspaceConfig | null {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    return JSON.parse(raw) as WorkspaceConfig;
  } catch {
    return null;
  }
}

export function saveWorkspaceConfig(config: WorkspaceConfig): void {
  const dir = path.dirname(CONFIG_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8');
}

export function getWorkspacePath(): string {
  const config = getWorkspaceConfig();
  if (!config || !config.workspacePath) {
    throw new ValidationError('Workspace path is not configured. Please configure it in Settings.');
  }
  return config.workspacePath;
}

export function assertSafePath(targetPath: string, basePath: string): void {
  const normalized = path.resolve(targetPath);
  const normalizedBase = path.resolve(basePath);
  if (!normalized.startsWith(normalizedBase + path.sep) && normalized !== normalizedBase) {
    throw new ValidationError('Invalid path: potential path traversal detected');
  }
}

export function getBoardPath(boardSlug: string): string {
  const workspace = getWorkspacePath();
  const boardPath = path.join(workspace, boardSlug);
  assertSafePath(boardPath, workspace);
  return boardPath;
}

export function getColumnPath(boardSlug: string, columnSlug: string): string {
  const workspace = getWorkspacePath();
  const colPath = path.join(workspace, boardSlug, columnSlug);
  assertSafePath(colPath, workspace);
  return colPath;
}

export function getTaskPath(boardSlug: string, columnSlug: string, taskSlug: string): string {
  const workspace = getWorkspacePath();
  const taskPath = path.join(workspace, boardSlug, columnSlug, taskSlug);
  assertSafePath(taskPath, workspace);
  return taskPath;
}

export function encodeId(relativePath: string): string {
  return Buffer.from(relativePath).toString('base64url');
}

export function decodeId(id: string): string {
  return Buffer.from(id, 'base64url').toString('utf-8');
}

export function parseBoardId(boardId: string): { boardSlug: string } {
  const relativePath = decodeId(boardId);
  const parts = relativePath.split('/');
  if (parts.length !== 1 || !parts[0]) {
    throw new ValidationError('Invalid board ID');
  }
  return { boardSlug: parts[0] };
}

export function parseColumnId(columnId: string): { boardSlug: string; columnSlug: string } {
  const relativePath = decodeId(columnId);
  const parts = relativePath.split('/');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new ValidationError('Invalid column ID');
  }
  return { boardSlug: parts[0], columnSlug: parts[1] };
}

export function parseTaskId(taskId: string): {
  boardSlug: string;
  columnSlug: string;
  taskSlug: string;
} {
  const relativePath = decodeId(taskId);
  const parts = relativePath.split('/');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new ValidationError('Invalid task ID');
  }
  return { boardSlug: parts[0], columnSlug: parts[1], taskSlug: parts[2] };
}
