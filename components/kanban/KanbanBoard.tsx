'use client';

import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Plus, Loader2, AlertCircle } from 'lucide-react';
import { Column, Task } from '@/types';
import { KanbanColumn } from './KanbanColumn';
import { KanbanCard } from './KanbanCard';
import { Button } from '@/components/ui/Button';

interface KanbanBoardProps {
  boardId: string;
  columns: Column[];
  tasks: Record<string, Task[]>;
  loading: boolean;
  error: string | null;
  onAddColumn: () => void;
  onRenameColumn: (columnId: string, name: string) => Promise<void>;
  onDeleteColumn: (columnId: string) => Promise<void>;
  onAddTask: (columnId: string) => void;
  onTaskClick: (task: Task) => void;
  onMoveTask: (taskId: string, fromColumnId: string, toColumnId: string) => Promise<void>;
  onReorderColumns: (orderedIds: string[]) => Promise<void>;
}

export function KanbanBoard({
  columns,
  tasks,
  loading,
  error,
  onAddColumn,
  onRenameColumn,
  onDeleteColumn,
  onAddTask,
  onTaskClick,
  onMoveTask,
  onReorderColumns,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [activeColumn, setActiveColumn] = useState<Column | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  function findColumnOfTask(taskId: string): string | null {
    for (const [colId, colTasks] of Object.entries(tasks)) {
      if (colTasks.some((t) => t.id === taskId)) return colId;
    }
    return null;
  }

  function onDragStart(event: DragStartEvent) {
    const data = event.active.data.current;
    if (data?.type === 'task') setActiveTask(data.task as Task);
    if (data?.type === 'column') setActiveColumn(data.column as Column);
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    if (activeId === overId) return;

    const activeData = active.data.current;
    if (activeData?.type !== 'task') return;

    const fromColId = findColumnOfTask(activeId);
    const toColId = over.data.current?.type === 'column'
      ? overId
      : findColumnOfTask(overId);

    if (!fromColId || !toColId || fromColId === toColId) return;
  }

  async function onDragEnd(event: DragEndEvent) {
    setActiveTask(null);
    setActiveColumn(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    const activeData = active.data.current;

    if (activeData?.type === 'task') {
      const fromColId = findColumnOfTask(activeId);
      const toColId = over.data.current?.type === 'column'
        ? overId
        : findColumnOfTask(overId);

      if (fromColId && toColId && fromColId !== toColId) {
        await onMoveTask(activeId, fromColId, toColId);
      }
    }

    if (activeData?.type === 'column') {
      const oldIndex = columns.findIndex((c) => c.id === activeId);
      const newIndex = columns.findIndex((c) => c.id === overId);
      if (oldIndex !== newIndex) {
        const reordered = arrayMove(columns, oldIndex, newIndex);
        await onReorderColumns(reordered.map((c) => c.id));
      }
    }
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 size={32} className="animate-spin text-indigo-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="flex items-center gap-2 text-red-600">
          <AlertCircle size={20} />
          <span className="text-sm">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-4 h-full items-start overflow-x-auto px-6 py-4 pb-6">
        {columns.map((col) => (
          <KanbanColumn
            key={col.id}
            column={col}
            tasks={tasks[col.id] ?? []}
            onTaskClick={onTaskClick}
            onAddTask={onAddTask}
            onRename={onRenameColumn}
            onDelete={onDeleteColumn}
          />
        ))}

        <Button
          variant="ghost"
          onClick={onAddColumn}
          className="shrink-0 w-72 h-10 justify-start border border-dashed border-gray-300 text-gray-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50"
        >
          <Plus size={16} />
          Add column
        </Button>
      </div>

      <DragOverlay>
        {activeTask && (
          <KanbanCard task={activeTask} onClick={() => {}} isDragging />
        )}
      </DragOverlay>
    </DndContext>
  );
}
