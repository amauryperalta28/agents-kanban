'use client';

import { useState } from 'react';
import { Plus, Loader2, AlertCircle, FolderOpen } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { BoardCard } from '@/components/board/BoardCard';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useBoards } from '@/hooks/useBoards';
import { useToast } from '@/components/ui/Toast';

export default function HomePage() {
  const { boards, loading, error, createBoard, renameBoard, deleteBoard } = useBoards();
  const { toast } = useToast();
  const [createOpen, setCreateOpen] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const handleCreate = async () => {
    if (!newBoardName.trim()) { setCreateError('Board name is required'); return; }
    setCreating(true);
    setCreateError('');
    try {
      const board = await createBoard(newBoardName.trim());
      if (board) {
        toast(`Board "${board.name}" created`, 'success');
        setCreateOpen(false);
        setNewBoardName('');
      }
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create board');
    } finally {
      setCreating(false);
    }
  };

  const handleRename = async (boardId: string, name: string) => {
    await renameBoard(boardId, name);
    toast('Board renamed', 'success');
  };

  const handleDelete = async (boardId: string) => {
    if (!confirm('Delete this board and all its contents?')) return;
    await deleteBoard(boardId);
    toast('Board deleted', 'success');
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Navbar />
      <main className="flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Boards</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage your AI agent task boards</p>
            </div>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus size={16} />
              New Board
            </Button>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-20">
              <Loader2 size={28} className="animate-spin text-indigo-500" />
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-3 text-center">
                <AlertCircle size={32} className="text-red-400" />
                <p className="text-sm text-red-600">{error}</p>
                {error.includes('Workspace path') && (
                  <a href="/settings" className="text-sm text-indigo-600 hover:underline">
                    Go to Settings →
                  </a>
                )}
              </div>
            </div>
          )}

          {!loading && !error && boards.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                <FolderOpen size={28} className="text-indigo-400" />
              </div>
              <div className="text-center">
                <p className="text-base font-medium text-gray-700">No boards yet</p>
                <p className="text-sm text-gray-500 mt-1">Create your first board to get started</p>
              </div>
              <Button onClick={() => setCreateOpen(true)}>
                <Plus size={15} /> Create Board
              </Button>
            </div>
          )}

          {!loading && !error && boards.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {boards.map((board) => (
                <BoardCard
                  key={board.id}
                  board={board}
                  onRename={handleRename}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Modal
        open={createOpen}
        onClose={() => { setCreateOpen(false); setNewBoardName(''); setCreateError(''); }}
        title="New Board"
        size="sm"
      >
        <div className="flex flex-col gap-4 p-6">
          <Input
            id="board-name"
            label="Board Name *"
            placeholder="e.g. Backend Improvements"
            value={newBoardName}
            onChange={(e) => setNewBoardName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            error={createError}
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => { setCreateOpen(false); setNewBoardName(''); setCreateError(''); }}>
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating ? 'Creating…' : 'Create Board'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
