'use client';

import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Column, Task } from '@/types';
import { KanbanCard } from './KanbanCard';
import { cn } from '@/lib/cn';

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: (columnId: string) => void;
  onRename: (columnId: string, newName: string) => Promise<void>;
  onDelete: (columnId: string) => Promise<void>;
}

export function KanbanColumn({
  column,
  tasks,
  onTaskClick,
  onAddTask,
  onRename,
  onDelete,
}: KanbanColumnProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [nameInput, setNameInput] = useState(column.name);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', column },
  });

  const handleRename = async () => {
    if (nameInput.trim() && nameInput.trim() !== column.name) {
      await onRename(column.id, nameInput.trim());
    } else {
      setNameInput(column.name);
    }
    setRenaming(false);
  };

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl bg-gray-50 border border-gray-200">
      <div className="flex items-center justify-between px-3 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-100 px-1.5 text-xs font-semibold text-indigo-700">
            {tasks.length}
          </span>
          {renaming ? (
            <input
              autoFocus
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onBlur={handleRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRename();
                if (e.key === 'Escape') { setNameInput(column.name); setRenaming(false); }
              }}
              className="flex-1 rounded border border-indigo-400 px-1.5 py-0.5 text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 min-w-0"
            />
          ) : (
            <h3 className="truncate text-sm font-semibold text-gray-800">{column.name}</h3>
          )}
        </div>

        <div className="relative ml-1 shrink-0">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-colors"
          >
            <MoreHorizontal size={15} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-7 z-20 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                <button
                  onClick={() => { setMenuOpen(false); setRenaming(true); }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Pencil size={13} /> Rename
                </button>
                <button
                  onClick={() => { setMenuOpen(false); onDelete(column.id); }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          'flex flex-col gap-2 p-2 flex-1 min-h-16 transition-colors rounded-b-xl',
          isOver && 'bg-indigo-50',
        )}
      >
        <SortableContext
          items={tasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <KanbanCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick(task)}
            />
          ))}
        </SortableContext>

        <button
          onClick={() => onAddTask(column.id)}
          className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs text-gray-400 hover:bg-gray-200 hover:text-gray-600 transition-colors mt-auto"
        >
          <Plus size={14} />
          Add task
        </button>
      </div>
    </div>
  );
}
