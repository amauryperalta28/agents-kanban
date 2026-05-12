import fs from 'fs';
import path from 'path';
import { Board } from '@/types';
import { getWorkspacePath, getBoardPath, encodeId } from './pathResolver';
import { NotFoundError, ConflictError } from '../errors';
import { fromFolderSlug } from '../validators/nameValidator';

export function listBoards(): Board[] {
  const workspace = getWorkspacePath();
  if (!fs.existsSync(workspace)) {
    return [];
  }
  const entries = fs.readdirSync(workspace, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
    .map((e) => {
      const boardPath = path.join(workspace, e.name);
      const columns = fs
        .readdirSync(boardPath, { withFileTypes: true })
        .filter((c) => c.isDirectory() && !c.name.startsWith('.'));
      return {
        id: encodeId(e.name),
        name: fromFolderSlug(e.name),
        slug: e.name,
        columnCount: columns.length,
      } as Board;
    });
}

export function createBoard(slug: string): Board {
  const boardPath = getBoardPath(slug);
  if (fs.existsSync(boardPath)) {
    throw new ConflictError(`Board "${slug}" already exists`);
  }
  fs.mkdirSync(boardPath, { recursive: true });
  return {
    id: encodeId(slug),
    name: fromFolderSlug(slug),
    slug,
    columnCount: 0,
  };
}

export function renameBoard(oldSlug: string, newSlug: string): Board {
  const oldPath = getBoardPath(oldSlug);
  const newPath = getBoardPath(newSlug);
  if (!fs.existsSync(oldPath)) throw new NotFoundError(`Board "${oldSlug}" not found`);
  if (fs.existsSync(newPath)) throw new ConflictError(`Board "${newSlug}" already exists`);
  fs.renameSync(oldPath, newPath);
  const columns = fs
    .readdirSync(newPath, { withFileTypes: true })
    .filter((c) => c.isDirectory() && !c.name.startsWith('.'));
  return {
    id: encodeId(newSlug),
    name: fromFolderSlug(newSlug),
    slug: newSlug,
    columnCount: columns.length,
  };
}

export function deleteBoard(slug: string): void {
  const boardPath = getBoardPath(slug);
  if (!fs.existsSync(boardPath)) throw new NotFoundError(`Board "${slug}" not found`);
  fs.rmSync(boardPath, { recursive: true, force: true });
}
