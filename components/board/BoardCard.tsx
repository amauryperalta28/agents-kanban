'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoreHorizontal, Pencil, Trash2, Layout } from 'lucide-react';
import { Board } from '@/types';
import { cn } from '@/lib/cn';

interface BoardCardProps {
  board: Board;
  onRename: (boardId: string, newName: string) => Promise<void>;
  onDelete: (boardId: string) => Promise<void>;
}

export function BoardCard({ board, onRename, onDelete }: BoardCardProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [nameInput, setNameInput] = useState(board.name);

  const handleRename = async () => {
    if (nameInput.trim() && nameInput.trim() !== board.name) {
      await onRename(board.id, nameInput.trim());
    }
    setRenaming(false);
  };

  return (
    <div
      className="group relative flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer"
      onClick={() => !renaming && !menuOpen && router.push(`/boards/${board.id}`)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <Layout size={20} />
          </div>
          {renaming ? (
            <input
              autoFocus
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onBlur={handleRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRename();
                if (e.key === 'Escape') { setNameInput(board.name); setRenaming(false); }
              }}
              onClick={(e) => e.stopPropagation()}
              className="rounded border border-indigo-400 px-2 py-1 text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          ) : (
            <h3 className="text-base font-semibold text-gray-900">{board.name}</h3>
          )}
        </div>

        <div className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="rounded-lg p-1.5 text-gray-400 opacity-0 group-hover:opacity-100 hover:bg-gray-100 hover:text-gray-600 transition-all"
          >
            <MoreHorizontal size={16} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-8 z-20 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                <button
                  onClick={() => { setMenuOpen(false); setRenaming(true); }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Pencil size={14} /> Rename
                </button>
                <button
                  onClick={() => { setMenuOpen(false); onDelete(board.id); }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <p className="text-xs text-gray-500">
        {board.columnCount} {board.columnCount === 1 ? 'column' : 'columns'}
      </p>
    </div>
  );
}
