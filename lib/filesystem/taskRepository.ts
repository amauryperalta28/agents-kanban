import fs from 'fs';
import path from 'path';
import { Task, TaskDetail, TaskFile, TaskMeta } from '@/types';
import { getColumnPath, getTaskPath, encodeId } from './pathResolver';
import { NotFoundError, ConflictError } from '../errors';
import { ValidationError } from '../errors';
import { toFolderSlug, fromFolderSlug, columnDisplayName } from '../validators/nameValidator';

const TASK_MD = 'task.md';
const TASK_META = 'task.meta.json';

function readMeta(taskPath: string): TaskMeta {
  const metaPath = path.join(taskPath, TASK_META);
  if (!fs.existsSync(metaPath)) {
    return {
      status: 'Unknown',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      movementHistory: [],
    };
  }
  return JSON.parse(fs.readFileSync(metaPath, 'utf-8')) as TaskMeta;
}

function writeMeta(taskPath: string, meta: TaskMeta): void {
  fs.writeFileSync(path.join(taskPath, TASK_META), JSON.stringify(meta, null, 2), 'utf-8');
}

function readContent(taskPath: string): string {
  const mdPath = path.join(taskPath, TASK_MD);
  if (!fs.existsSync(mdPath)) return '';
  return fs.readFileSync(mdPath, 'utf-8');
}

export function listTasks(boardSlug: string, columnSlug: string): Task[] {
  const colPath = getColumnPath(boardSlug, columnSlug);
  if (!fs.existsSync(colPath)) throw new NotFoundError(`Column "${columnSlug}" not found`);

  return fs
    .readdirSync(colPath, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => {
      const taskPath = path.join(colPath, e.name);
      const meta = readMeta(taskPath);
      return {
        id: encodeId(`${boardSlug}/${columnSlug}/${e.name}`),
        name: fromFolderSlug(e.name),
        slug: e.name,
        columnId: encodeId(`${boardSlug}/${columnSlug}`),
        boardId: encodeId(boardSlug),
        meta,
      } as Task;
    });
}

export function getTask(
  boardSlug: string,
  columnSlug: string,
  taskSlug: string,
): TaskDetail {
  const taskPath = getTaskPath(boardSlug, columnSlug, taskSlug);
  if (!fs.existsSync(taskPath)) throw new NotFoundError(`Task "${taskSlug}" not found`);

  const meta = readMeta(taskPath);
  const content = readContent(taskPath);

  return {
    id: encodeId(`${boardSlug}/${columnSlug}/${taskSlug}`),
    name: fromFolderSlug(taskSlug),
    slug: taskSlug,
    columnId: encodeId(`${boardSlug}/${columnSlug}`),
    boardId: encodeId(boardSlug),
    meta,
    content,
  };
}

export function createTask(
  boardSlug: string,
  columnSlug: string,
  name: string,
  description: string,
  prompt: string,
): Task {
  const taskSlug = toFolderSlug(name);
  const taskPath = getTaskPath(boardSlug, columnSlug, taskSlug);

  if (fs.existsSync(taskPath)) throw new ConflictError(`Task "${taskSlug}" already exists`);

  fs.mkdirSync(taskPath, { recursive: true });

  const now = new Date().toISOString();
  const status = columnDisplayName(columnSlug);
  const meta: TaskMeta = {
    status,
    createdAt: now,
    updatedAt: now,
    movementHistory: [{ timestamp: now, from: null, to: columnSlug, action: 'created' }],
  };

  writeMeta(taskPath, meta);

  const content = `# ${name}\n\n## Description\n\n${description || '_No description provided._'}\n\n## Agent Prompt\n\n${prompt || '_No prompt provided._'}\n`;
  fs.writeFileSync(path.join(taskPath, TASK_MD), content, 'utf-8');

  return {
    id: encodeId(`${boardSlug}/${columnSlug}/${taskSlug}`),
    name,
    slug: taskSlug,
    columnId: encodeId(`${boardSlug}/${columnSlug}`),
    boardId: encodeId(boardSlug),
    meta,
  };
}

export function updateTaskContent(
  boardSlug: string,
  columnSlug: string,
  taskSlug: string,
  content: string,
): TaskDetail {
  const taskPath = getTaskPath(boardSlug, columnSlug, taskSlug);
  if (!fs.existsSync(taskPath)) throw new NotFoundError(`Task "${taskSlug}" not found`);

  fs.writeFileSync(path.join(taskPath, TASK_MD), content, 'utf-8');

  const meta = readMeta(taskPath);
  meta.updatedAt = new Date().toISOString();
  writeMeta(taskPath, meta);

  return getTask(boardSlug, columnSlug, taskSlug);
}

export function moveTask(
  boardSlug: string,
  fromColumnSlug: string,
  taskSlug: string,
  toColumnSlug: string,
): Task {
  const fromPath = getTaskPath(boardSlug, fromColumnSlug, taskSlug);
  const toPath = getTaskPath(boardSlug, toColumnSlug, taskSlug);

  if (!fs.existsSync(fromPath)) throw new NotFoundError(`Task "${taskSlug}" not found`);
  if (fs.existsSync(toPath)) {
    throw new ConflictError(`Task "${taskSlug}" already exists in the target column`);
  }

  const meta = readMeta(fromPath);
  const now = new Date().toISOString();
  meta.status = columnDisplayName(toColumnSlug);
  meta.updatedAt = now;
  meta.movementHistory.push({
    timestamp: now,
    from: fromColumnSlug,
    to: toColumnSlug,
    action: 'moved',
  });

  fs.renameSync(fromPath, toPath);
  writeMeta(toPath, meta);

  return {
    id: encodeId(`${boardSlug}/${toColumnSlug}/${taskSlug}`),
    name: fromFolderSlug(taskSlug),
    slug: taskSlug,
    columnId: encodeId(`${boardSlug}/${toColumnSlug}`),
    boardId: encodeId(boardSlug),
    meta,
  };
}

export function listTaskFiles(
  boardSlug: string,
  columnSlug: string,
  taskSlug: string,
): TaskFile[] {
  const taskPath = getTaskPath(boardSlug, columnSlug, taskSlug);
  if (!fs.existsSync(taskPath)) throw new NotFoundError(`Task "${taskSlug}" not found`);

  return fs
    .readdirSync(taskPath)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const filePath = path.join(taskPath, f);
      const stat = fs.statSync(filePath);
      return { name: f, updatedAt: stat.mtime.toISOString() };
    })
    .sort((a, b) => {
      if (a.name === TASK_MD) return -1;
      if (b.name === TASK_MD) return 1;
      return a.name.localeCompare(b.name);
    });
}

export function readTaskFile(
  boardSlug: string,
  columnSlug: string,
  taskSlug: string,
  fileName: string,
): string {
  if (!fileName.endsWith('.md')) throw new ValidationError('Only .md files are supported');
  const taskPath = getTaskPath(boardSlug, columnSlug, taskSlug);
  const filePath = path.join(taskPath, fileName);
  assertFileInTask(filePath, taskPath);
  if (!fs.existsSync(filePath)) throw new NotFoundError(`File "${fileName}" not found`);
  return fs.readFileSync(filePath, 'utf-8');
}

export function writeTaskFile(
  boardSlug: string,
  columnSlug: string,
  taskSlug: string,
  fileName: string,
  content: string,
): void {
  if (!fileName.endsWith('.md')) throw new ValidationError('Only .md files are supported');
  const taskPath = getTaskPath(boardSlug, columnSlug, taskSlug);
  if (!fs.existsSync(taskPath)) throw new NotFoundError(`Task "${taskSlug}" not found`);
  const filePath = path.join(taskPath, fileName);
  assertFileInTask(filePath, taskPath);

  fs.writeFileSync(filePath, content, 'utf-8');

  const meta = readMeta(taskPath);
  meta.updatedAt = new Date().toISOString();
  writeMeta(taskPath, meta);
}

export function attachPromptImprovement(
  boardSlug: string,
  columnSlug: string,
  taskSlug: string,
  content: string,
): string {
  const fileName = 'prompt-improvement.md';
  const taskPath = getTaskPath(boardSlug, columnSlug, taskSlug);
  if (!fs.existsSync(taskPath)) throw new NotFoundError(`Task "${taskSlug}" not found`);
  const filePath = path.join(taskPath, fileName);

  fs.writeFileSync(filePath, content, 'utf-8');

  const meta = readMeta(taskPath);
  meta.updatedAt = new Date().toISOString();
  writeMeta(taskPath, meta);

  return fileName;
}

export function attachProposal(
  boardSlug: string,
  columnSlug: string,
  taskSlug: string,
  content: string,
): string {
  const fileName = 'proposal.md';
  const taskPath = getTaskPath(boardSlug, columnSlug, taskSlug);
  if (!fs.existsSync(taskPath)) throw new NotFoundError(`Task "${taskSlug}" not found`);
  const filePath = path.join(taskPath, fileName);

  fs.writeFileSync(filePath, content, 'utf-8');

  const meta = readMeta(taskPath);
  meta.updatedAt = new Date().toISOString();
  writeMeta(taskPath, meta);

  return fileName;
}

function assertFileInTask(filePath: string, taskPath: string): void {
  const normalized = path.resolve(filePath);
  const normalizedTask = path.resolve(taskPath);
  if (!normalized.startsWith(normalizedTask + path.sep)) {
    throw new ValidationError('Invalid file path');
  }
}
