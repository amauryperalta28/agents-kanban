import fs from 'fs';
import path from 'path';
import { Column } from '@/types';
import { getBoardPath, getColumnPath, encodeId } from './pathResolver';
import { NotFoundError, ConflictError } from '../errors';
import { parseColumnFolder, columnFolderName } from '../validators/nameValidator';

export function listColumns(boardSlug: string): Column[] {
  const boardPath = getBoardPath(boardSlug);
  if (!fs.existsSync(boardPath)) throw new NotFoundError(`Board "${boardSlug}" not found`);

  const entries = fs.readdirSync(boardPath, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && !e.name.startsWith('.') && /^\d+-.+/.test(e.name))
    .map((e) => {
      const { name, order } = parseColumnFolder(e.name);
      const colPath = path.join(boardPath, e.name);
      const tasks = fs
        .readdirSync(colPath, { withFileTypes: true })
        .filter((t) => t.isDirectory() && !t.name.startsWith('.'));
      return {
        id: encodeId(`${boardSlug}/${e.name}`),
        name,
        slug: e.name,
        order,
        boardId: encodeId(boardSlug),
        taskCount: tasks.length,
      } as Column;
    })
    .sort((a, b) => a.order - b.order);
}

export function createColumn(boardSlug: string, name: string, order: number): Column {
  const boardPath = getBoardPath(boardSlug);
  if (!fs.existsSync(boardPath)) throw new NotFoundError(`Board "${boardSlug}" not found`);

  const folder = columnFolderName(name, order);
  const colPath = getColumnPath(boardSlug, folder);
  if (fs.existsSync(colPath)) throw new ConflictError(`Column "${folder}" already exists`);

  fs.mkdirSync(colPath, { recursive: true });
  return {
    id: encodeId(`${boardSlug}/${folder}`),
    name,
    slug: folder,
    order,
    boardId: encodeId(boardSlug),
    taskCount: 0,
  };
}

export function renameColumn(boardSlug: string, oldFolder: string, newName: string): Column {
  const { order } = parseColumnFolder(oldFolder);
  const newFolder = columnFolderName(newName, order);
  const oldPath = getColumnPath(boardSlug, oldFolder);
  const newPath = getColumnPath(boardSlug, newFolder);

  if (!fs.existsSync(oldPath)) throw new NotFoundError(`Column "${oldFolder}" not found`);
  if (fs.existsSync(newPath) && oldPath !== newPath) {
    throw new ConflictError(`Column "${newFolder}" already exists`);
  }

  fs.renameSync(oldPath, newPath);
  const tasks = fs
    .readdirSync(newPath, { withFileTypes: true })
    .filter((t) => t.isDirectory() && !t.name.startsWith('.'));

  return {
    id: encodeId(`${boardSlug}/${newFolder}`),
    name: newName,
    slug: newFolder,
    order,
    boardId: encodeId(boardSlug),
    taskCount: tasks.length,
  };
}

export function reorderColumns(boardSlug: string, orderedSlugs: string[]): Column[] {
  const boardPath = getBoardPath(boardSlug);
  if (!fs.existsSync(boardPath)) throw new NotFoundError(`Board "${boardSlug}" not found`);

  const result: Column[] = [];

  for (let i = 0; i < orderedSlugs.length; i++) {
    const oldFolder = orderedSlugs[i];
    const { name } = parseColumnFolder(oldFolder);
    const newOrder = i + 1;
    const newFolder = columnFolderName(name, newOrder);

    const oldPath = getColumnPath(boardSlug, oldFolder);
    if (!fs.existsSync(oldPath)) throw new NotFoundError(`Column "${oldFolder}" not found`);

    if (oldFolder !== newFolder) {
      const newPath = getColumnPath(boardSlug, newFolder);
      fs.renameSync(oldPath, newPath);
    }

    const colPath = getColumnPath(boardSlug, newFolder);
    const tasks = fs
      .readdirSync(colPath, { withFileTypes: true })
      .filter((t) => t.isDirectory() && !t.name.startsWith('.'));

    result.push({
      id: encodeId(`${boardSlug}/${newFolder}`),
      name,
      slug: newFolder,
      order: newOrder,
      boardId: encodeId(boardSlug),
      taskCount: tasks.length,
    });
  }

  return result;
}

export function deleteColumn(boardSlug: string, columnFolder: string): void {
  const colPath = getColumnPath(boardSlug, columnFolder);
  if (!fs.existsSync(colPath)) throw new NotFoundError(`Column "${columnFolder}" not found`);

  const tasks = fs
    .readdirSync(colPath, { withFileTypes: true })
    .filter((t) => t.isDirectory() && !t.name.startsWith('.'));
  if (tasks.length > 0) {
    throw new ConflictError('Cannot delete a column that contains tasks');
  }

  fs.rmSync(colPath, { recursive: true, force: true });
}
