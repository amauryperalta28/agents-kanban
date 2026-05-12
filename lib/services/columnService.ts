import { Column } from '@/types';
import * as columnRepo from '../filesystem/columnRepository';
import { parseBoardId, parseColumnId } from '../filesystem/pathResolver';
import { validateName } from '../validators/nameValidator';

export function listColumns(boardId: string): Column[] {
  const { boardSlug } = parseBoardId(boardId);
  return columnRepo.listColumns(boardSlug);
}

export function createColumn(boardId: string, name: string): Column {
  validateName(name);
  const { boardSlug } = parseBoardId(boardId);
  const existing = columnRepo.listColumns(boardSlug);
  const nextOrder = existing.length + 1;
  return columnRepo.createColumn(boardSlug, name, nextOrder);
}

export function renameColumn(columnId: string, newName: string): Column {
  validateName(newName);
  const { boardSlug, columnSlug } = parseColumnId(columnId);
  return columnRepo.renameColumn(boardSlug, columnSlug, newName);
}

export function reorderColumns(boardId: string, orderedColumnIds: string[]): Column[] {
  const { boardSlug } = parseBoardId(boardId);
  const orderedSlugs = orderedColumnIds.map((id) => {
    const { columnSlug } = parseColumnId(id);
    return columnSlug;
  });
  return columnRepo.reorderColumns(boardSlug, orderedSlugs);
}

export function deleteColumn(columnId: string): void {
  const { boardSlug, columnSlug } = parseColumnId(columnId);
  columnRepo.deleteColumn(boardSlug, columnSlug);
}
