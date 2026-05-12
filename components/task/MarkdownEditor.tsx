'use client';

import { useState } from 'react';
import { Eye, Code2 } from 'lucide-react';
import { MarkdownViewer } from './MarkdownViewer';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  minRows?: number;
}

export function MarkdownEditor({ value, onChange, className, minRows = 12 }: MarkdownEditorProps) {
  const [preview, setPreview] = useState(false);

  return (
    <div className={cn('flex flex-col border border-gray-200 rounded-lg overflow-hidden', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-gray-200 bg-gray-50 px-3 py-2">
        <span className="text-xs text-gray-500 font-medium">Markdown</span>
        <div className="flex gap-1">
          <Button
            variant={!preview ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setPreview(false)}
          >
            <Code2 size={13} /> Edit
          </Button>
          <Button
            variant={preview ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setPreview(true)}
          >
            <Eye size={13} /> Preview
          </Button>
        </div>
      </div>

      {preview ? (
        <div className="p-4 min-h-48 overflow-y-auto">
          <MarkdownViewer content={value} />
        </div>
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={minRows}
          className="w-full resize-none bg-white px-3 py-3 text-sm font-mono text-gray-900 focus:outline-none"
          placeholder="Write markdown here..."
          spellCheck={false}
        />
      )}
    </div>
  );
}
