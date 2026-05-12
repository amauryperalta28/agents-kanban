'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Kanban, Settings } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-6">
      <Link href="/" className="flex items-center gap-2.5 font-semibold text-gray-900 hover:text-indigo-600 transition-colors">
        <Kanban size={20} className="text-indigo-600" />
        <span>Agents Kanban</span>
      </Link>
      <nav className="flex items-center gap-1">
        <Link
          href="/"
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            pathname === '/' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100',
          )}
        >
          Boards
        </Link>
        <Link
          href="/settings"
          className={cn(
            'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
            pathname === '/settings' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-100',
          )}
        >
          <Settings size={15} />
          Settings
        </Link>
      </nav>
    </header>
  );
}
