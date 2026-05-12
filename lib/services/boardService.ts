import { Board } from '@/types';
import * as boardRepo from '../filesystem/boardRepository';
import { parseBoardId } from '../filesystem/pathResolver';
import { validateName, toFolderSlug } from '../validators/nameValidator';

export function listBoards(): Board[] {
  return boardRepo.listBoards();
}

export function createBoard(name: string): Board {
  validateName(name);
  const slug = toFolderSlug(name);
  return boardRepo.createBoard(slug);
}

export function renameBoard(boardId: string, newName: string): Board {
  validateName(newName);
  const { boardSlug } = parseBoardId(boardId);
  const newSlug = toFolderSlug(newName);
  return boardRepo.renameBoard(boardSlug, newSlug);
}

export function deleteBoard(boardId: string): void {
  const { boardSlug } = parseBoardId(boardId);
  boardRepo.deleteBoard(boardSlug);
}
