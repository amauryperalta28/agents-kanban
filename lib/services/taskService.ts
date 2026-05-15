import { Task, TaskDetail, TaskFile } from '@/types';
import * as taskRepo from '../filesystem/taskRepository';
import { parseColumnId, parseTaskId } from '../filesystem/pathResolver';
import { validateName, validateFileName } from '../validators/nameValidator';

export function listTasks(columnId: string): Task[] {
  const { boardSlug, columnSlug } = parseColumnId(columnId);
  return taskRepo.listTasks(boardSlug, columnSlug);
}

export function getTask(taskId: string): TaskDetail {
  const { boardSlug, columnSlug, taskSlug } = parseTaskId(taskId);
  return taskRepo.getTask(boardSlug, columnSlug, taskSlug);
}

export function createTask(
  columnId: string,
  name: string,
  description: string,
  prompt: string,
): Task {
  validateName(name);
  const { boardSlug, columnSlug } = parseColumnId(columnId);
  return taskRepo.createTask(boardSlug, columnSlug, name, description, prompt);
}

export function updateTaskContent(taskId: string, content: string): TaskDetail {
  const { boardSlug, columnSlug, taskSlug } = parseTaskId(taskId);
  return taskRepo.updateTaskContent(boardSlug, columnSlug, taskSlug, content);
}

export function moveTask(taskId: string, toColumnId: string): Task {
  const { boardSlug, columnSlug: fromColumnSlug, taskSlug } = parseTaskId(taskId);
  const { columnSlug: toColumnSlug } = parseColumnId(toColumnId);
  return taskRepo.moveTask(boardSlug, fromColumnSlug, taskSlug, toColumnSlug);
}

export function listTaskFiles(taskId: string): TaskFile[] {
  const { boardSlug, columnSlug, taskSlug } = parseTaskId(taskId);
  return taskRepo.listTaskFiles(boardSlug, columnSlug, taskSlug);
}

export function readTaskFile(taskId: string, fileName: string): string {
  const { boardSlug, columnSlug, taskSlug } = parseTaskId(taskId);
  return taskRepo.readTaskFile(boardSlug, columnSlug, taskSlug, fileName);
}

export function writeTaskFile(taskId: string, fileName: string, content: string): void {
  validateFileName(fileName);
  const { boardSlug, columnSlug, taskSlug } = parseTaskId(taskId);
  taskRepo.writeTaskFile(boardSlug, columnSlug, taskSlug, fileName, content);
}

export function attachPromptImprovement(taskId: string, content: string): string {
  const { boardSlug, columnSlug, taskSlug } = parseTaskId(taskId);
  return taskRepo.attachPromptImprovement(boardSlug, columnSlug, taskSlug, content);
}

export function attachProposal(taskId: string, content: string): string {
  const { boardSlug, columnSlug, taskSlug } = parseTaskId(taskId);
  return taskRepo.attachProposal(boardSlug, columnSlug, taskSlug, content);
}
