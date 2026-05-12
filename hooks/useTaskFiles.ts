'use client';

import { useState, useEffect, useCallback } from 'react';
import { TaskFile } from '@/types';

export function useTaskFiles(taskId: string | null) {
  const [files, setFiles] = useState<TaskFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFiles = useCallback(async () => {
    if (!taskId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/tasks/${taskId}/files`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to fetch files');
      }
      setFiles(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  const readFile = async (fileName: string): Promise<string> => {
    const res = await fetch(`/api/tasks/${taskId}/files/${encodeURIComponent(fileName)}`);
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to read file');
    }
    const data = await res.json();
    return data.content as string;
  };

  const writeFile = async (fileName: string, content: string): Promise<void> => {
    const res = await fetch(`/api/tasks/${taskId}/files/${encodeURIComponent(fileName)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to write file');
    }
    await fetchFiles();
  };

  return { files, loading, error, fetchFiles, readFile, writeFile };
}
