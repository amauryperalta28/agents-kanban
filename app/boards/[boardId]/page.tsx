'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { CreateColumnModal } from '@/components/kanban/CreateColumnModal';
import { CreateTaskModal } from '@/components/task/CreateTaskModal';
import { TaskModal } from '@/components/task/TaskModal';
import { useKanban } from '@/hooks/useKanban';
import { useToast } from '@/components/ui/Toast';
import { Board, Task } from '@/types';

interface Props {
  params: Promise<{ boardId: string }>;
}

export default function BoardPage({ params }: Props) {
  const { boardId } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const [board, setBoard] = useState<Board | null>(null);

  useEffect(() => {
    fetch('/api/boards')
      .then((r) => r.json())
      .then((boards: Board[]) => {
        const found = boards.find((b) => b.id === boardId);
        if (found) setBoard(found);
      })
      .catch(() => {});
  }, [boardId]);

  const {
    columns,
    tasks,
    loading,
    error,
    createColumn,
    renameColumn,
    deleteColumn,
    createTask,
    moveTask,
    reorderColumns,
  } = useKanban(boardId);

  const [addColumnOpen, setAddColumnOpen] = useState(false);
  const [addTaskColumnId, setAddTaskColumnId] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const handleCreateColumn = async (name: string) => {
    const col = await createColumn(name);
    if (col) toast(`Column "${col.name}" added`, 'success');
    else toast('Failed to create column', 'error');
  };

  const handleDeleteColumn = async (columnId: string) => {
    const col = columns.find((c) => c.id === columnId);
    const taskCount = tasks[columnId]?.length ?? 0;
    if (taskCount > 0) {
      toast('Cannot delete a column that contains tasks', 'error');
      return;
    }
    if (!confirm(`Delete column "${col?.name}"?`)) return;
    await deleteColumn(columnId);
    toast('Column deleted', 'success');
  };

  const handleCreateTask = async (
    columnId: string,
    name: string,
    description: string,
    prompt: string,
  ) => {
    const task = await createTask(columnId, name, description, prompt);
    if (task) toast(`Task "${task.name}" created`, 'success');
    else throw new Error(error ?? 'Failed to create task');
  };

  const handleMoveTask = async (taskId: string, fromColumnId: string, toColumnId: string) => {
    await moveTask(taskId, fromColumnId, toColumnId);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Navbar />
      <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-6 py-3 shrink-0">
        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={15} />
          Boards
        </button>
        <span className="text-gray-300">/</span>
        {loading ? (
          <Loader2 size={14} className="animate-spin text-gray-400" />
        ) : (
          <h1 className="text-sm font-semibold text-gray-900">{board?.name ?? '…'}</h1>
        )}
      </div>

      <div className="flex-1 overflow-hidden">
        <KanbanBoard
          boardId={boardId}
          columns={columns}
          tasks={tasks}
          loading={loading}
          error={error}
          onAddColumn={() => setAddColumnOpen(true)}
          onRenameColumn={renameColumn}
          onDeleteColumn={handleDeleteColumn}
          onAddTask={(colId) => setAddTaskColumnId(colId)}
          onTaskClick={setSelectedTask}
          onMoveTask={handleMoveTask}
          onReorderColumns={reorderColumns}
        />
      </div>

      <CreateColumnModal
        open={addColumnOpen}
        onClose={() => setAddColumnOpen(false)}
        onCreate={handleCreateColumn}
      />

      <CreateTaskModal
        open={!!addTaskColumnId}
        columnId={addTaskColumnId}
        onClose={() => setAddTaskColumnId(null)}
        onCreate={handleCreateTask}
      />

      <TaskModal
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  );
}
