'use client';

import { useState, useEffect, useCallback } from 'react';
import { Column, Task } from '@/types';

export function useKanban(boardId: string) {
  const [columns, setColumns] = useState<Column[]>([]);
  const [tasks, setTasks] = useState<Record<string, Task[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchColumns = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/boards/${boardId}/columns`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to fetch columns');
      }
      const cols: Column[] = await res.json();
      setColumns(cols);

      const taskMap: Record<string, Task[]> = {};
      await Promise.all(
        cols.map(async (col) => {
          const colTaskRes = await fetch(
            `/api/tasks?columnId=${encodeURIComponent(col.id)}`,
          );
          if (colTaskRes.ok) {
            taskMap[col.id] = await colTaskRes.json();
          } else {
            taskMap[col.id] = [];
          }
        }),
      );
      setTasks(taskMap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [boardId]);

  useEffect(() => {
    if (boardId) fetchColumns();
  }, [boardId, fetchColumns]);

  const createColumn = async (name: string): Promise<Column | null> => {
    try {
      const res = await fetch(`/api/boards/${boardId}/columns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create column');
      }
      const column: Column = await res.json();
      setColumns((prev) => [...prev, column]);
      setTasks((prev) => ({ ...prev, [column.id]: [] }));
      return column;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return null;
    }
  };

  const renameColumn = async (columnId: string, name: string): Promise<void> => {
    try {
      const res = await fetch(`/api/columns/${columnId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to rename column');
      }
      const updated: Column = await res.json();
      setColumns((prev) => prev.map((c) => (c.id === columnId ? updated : c)));
      const oldTasks = tasks[columnId] ?? [];
      setTasks((prev) => {
        const next = { ...prev };
        delete next[columnId];
        next[updated.id] = oldTasks.map((t) => ({ ...t, columnId: updated.id }));
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const deleteColumn = async (columnId: string): Promise<void> => {
    try {
      const res = await fetch(`/api/columns/${columnId}`, { method: 'DELETE' });
      if (!res.ok && res.status !== 204) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete column');
      }
      setColumns((prev) => prev.filter((c) => c.id !== columnId));
      setTasks((prev) => {
        const next = { ...prev };
        delete next[columnId];
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const createTask = async (
    columnId: string,
    name: string,
    description: string,
    prompt: string,
  ): Promise<Task | null> => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columnId, name, description, prompt }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create task');
      }
      const task: Task = await res.json();
      setTasks((prev) => ({
        ...prev,
        [columnId]: [...(prev[columnId] ?? []), task],
      }));
      setColumns((prev) =>
        prev.map((c) => (c.id === columnId ? { ...c, taskCount: c.taskCount + 1 } : c)),
      );
      return task;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return null;
    }
  };

  const moveTask = async (taskId: string, fromColumnId: string, toColumnId: string): Promise<void> => {
    const fromTasks = tasks[fromColumnId] ?? [];
    const task = fromTasks.find((t) => t.id === taskId);
    if (!task) return;

    setTasks((prev) => ({
      ...prev,
      [fromColumnId]: (prev[fromColumnId] ?? []).filter((t) => t.id !== taskId),
      [toColumnId]: [...(prev[toColumnId] ?? []), { ...task, columnId: toColumnId }],
    }));
    setColumns((prev) =>
      prev.map((c) => {
        if (c.id === fromColumnId) return { ...c, taskCount: Math.max(0, c.taskCount - 1) };
        if (c.id === toColumnId) return { ...c, taskCount: c.taskCount + 1 };
        return c;
      }),
    );

    try {
      const res = await fetch(`/api/tasks/${taskId}/move`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toColumnId }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to move task');
      }
      const updated: Task = await res.json();
      setTasks((prev) => ({
        ...prev,
        [toColumnId]: (prev[toColumnId] ?? []).map((t) =>
          t.id === taskId ? updated : t,
        ),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      fetchColumns();
    }
  };

  const reorderColumns = async (orderedIds: string[]): Promise<void> => {
    const optimistic = orderedIds.map(
      (id) => columns.find((c) => c.id === id)!,
    ).filter(Boolean);
    setColumns(optimistic);

    try {
      const anyId = orderedIds[0];
      const res = await fetch(`/api/columns/${anyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ boardId, orderedColumnIds: orderedIds }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to reorder columns');
      }
      const updated: Column[] = await res.json();
      setColumns(updated);
      const newTaskMap: Record<string, Task[]> = {};
      updated.forEach((col) => {
        const oldCol = optimistic.find((c) => c.name === col.name);
        if (oldCol) {
          newTaskMap[col.id] = (tasks[oldCol.id] ?? []).map((t) => ({
            ...t,
            columnId: col.id,
          }));
        } else {
          newTaskMap[col.id] = [];
        }
      });
      setTasks(newTaskMap);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      fetchColumns();
    }
  };

  return {
    columns,
    tasks,
    loading,
    error,
    fetchColumns,
    createColumn,
    renameColumn,
    deleteColumn,
    createTask,
    moveTask,
    reorderColumns,
  };
}
