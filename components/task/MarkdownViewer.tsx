'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/cn';

interface MarkdownViewerProps {
  content: string;
  className?: string;
}

export function MarkdownViewer({ content, className }: MarkdownViewerProps) {
  return (
    <div
      className={cn(
        'prose prose-sm max-w-none text-gray-800',
        'prose-headings:font-semibold prose-headings:text-gray-900',
        'prose-code:rounded prose-code:bg-gray-100 prose-code:px-1 prose-code:py-0.5 prose-code:text-xs prose-code:font-mono',
        'prose-pre:bg-gray-900 prose-pre:text-gray-100',
        'prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline',
        'prose-blockquote:border-l-indigo-400 prose-blockquote:text-gray-600',
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>
        {content || '_No content_'}
      </ReactMarkdown>
    </div>
  );
}
