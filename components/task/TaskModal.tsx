'use client';

import { useState, useEffect } from 'react';
import { Save, Plus, FileText, Clock, History, Loader2 } from 'lucide-react';
import { Task, TaskDetail } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { MarkdownEditor } from './MarkdownEditor';
import { MarkdownViewer } from './MarkdownViewer';
import { useTaskFiles } from '@/hooks/useTaskFiles';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/cn';

interface TaskModalProps {
  task: Task | null;
  onClose: () => void;
}

export function TaskModal({ task, onClose }: TaskModalProps) {
  const { toast } = useToast();
  const [detail, setDetail] = useState<TaskDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activeFile, setActiveFile] = useState<string>('task.md');
  const [fileContent, setFileContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [showNewFile, setShowNewFile] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'history'>('editor');

  const { files, fetchFiles, readFile, writeFile } = useTaskFiles(task?.id ?? null);

  useEffect(() => {
    if (!task) return;
    setLoadingDetail(true);
    fetch(`/api/tasks/${task.id}`)
      .then((r) => r.json())
      .then((d: TaskDetail) => {
        setDetail(d);
        setFileContent(d.content ?? '');
        setActiveFile('task.md');
        setDirty(false);
      })
      .catch(() => toast('Failed to load task details', 'error'))
      .finally(() => setLoadingDetail(false));
  }, [task]);

  const loadFile = async (fileName: string) => {
    if (dirty) {
      const ok = confirm('You have unsaved changes. Discard?');
      if (!ok) return;
    }
    setActiveFile(fileName);
    try {
      const content = await readFile(fileName);
      setFileContent(content);
      setDirty(false);
    } catch {
      toast(`Failed to load ${fileName}`, 'error');
    }
  };

  const handleSave = async () => {
    if (!task) return;
    setSaving(true);
    try {
      if (activeFile === 'task.md') {
        const res = await fetch(`/api/tasks/${task.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: fileContent }),
        });
        if (!res.ok) throw new Error((await res.json()).error);
        const updated: TaskDetail = await res.json();
        setDetail(updated);
      } else {
        await writeFile(activeFile, fileContent);
      }
      setDirty(false);
      toast('Saved', 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateFile = async () => {
    const name = newFileName.trim().endsWith('.md')
      ? newFileName.trim()
      : `${newFileName.trim()}.md`;
    try {
      await writeFile(name, `# ${name.replace('.md', '')}\n\n`);
      setShowNewFile(false);
      setNewFileName('');
      await fetchFiles();
      await loadFile(name);
      toast(`Created ${name}`, 'success');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create file', 'error');
    }
  };

  if (!task) return null;

  return (
    <Modal open={!!task} onClose={onClose} size="xl">
      <div className="flex h-full" style={{ minHeight: '70vh' }}>
        <div className="flex w-52 shrink-0 flex-col border-r border-gray-200 bg-gray-50">
          <div className="p-3 border-b border-gray-200">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Files</h3>
          </div>
          <div className="flex flex-col gap-0.5 p-2 flex-1 overflow-y-auto">
            {files.map((f) => (
              <button
                key={f.name}
                onClick={() => loadFile(f.name)}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                  activeFile === f.name
                    ? 'bg-indigo-100 text-indigo-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-200',
                )}
              >
                <FileText size={13} className="shrink-0" />
                <span className="truncate">{f.name}</span>
              </button>
            ))}
          </div>

          <div className="p-2 border-t border-gray-200">
            {showNewFile ? (
              <div className="flex flex-col gap-1.5">
                <input
                  autoFocus
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateFile();
                    if (e.key === 'Escape') setShowNewFile(false);
                  }}
                  placeholder="filename.md"
                  className="w-full rounded border border-gray-300 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <div className="flex gap-1">
                  <Button size="sm" onClick={handleCreateFile} className="flex-1 text-xs h-6">Create</Button>
                  <Button size="sm" variant="ghost" onClick={() => setShowNewFile(false)} className="text-xs h-6">Cancel</Button>
                </div>
              </div>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowNewFile(true)}
                className="w-full justify-start text-xs text-gray-500"
              >
                <Plus size={12} /> New file
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3 shrink-0">
            <div className="flex-1 min-w-0">
              <h2 className="text-base font-semibold text-gray-900 truncate">{task.name}</h2>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  {task.meta.status}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                  <Clock size={11} />
                  {new Date(task.meta.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="flex rounded-lg border border-gray-200 overflow-hidden">
                <button
                  onClick={() => setActiveTab('editor')}
                  className={cn('px-3 py-1.5 text-xs font-medium transition-colors', activeTab === 'editor' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50')}
                >
                  Editor
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={cn('px-3 py-1.5 text-xs font-medium transition-colors', activeTab === 'history' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50')}
                >
                  <History size={12} className="inline mr-1" />History
                </button>
              </div>
              {activeTab === 'editor' && (
                <Button size="sm" onClick={handleSave} disabled={saving || !dirty}>
                  {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                  Save
                </Button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loadingDetail ? (
              <div className="flex h-full items-center justify-center">
                <Loader2 size={24} className="animate-spin text-indigo-500" />
              </div>
            ) : activeTab === 'editor' ? (
              <div className="p-4">
                <MarkdownEditor
                  value={fileContent}
                  onChange={(v) => { setFileContent(v); setDirty(true); }}
                  minRows={16}
                />
              </div>
            ) : (
              <div className="p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Movement History</h4>
                {detail?.meta.movementHistory.length === 0 ? (
                  <p className="text-sm text-gray-400">No history yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {detail?.meta.movementHistory.map((entry, i) => (
                      <div key={i} className="flex items-start gap-3 rounded-lg border border-gray-100 bg-gray-50 p-3">
                        <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-indigo-400" />
                        <div>
                          <p className="text-xs font-medium text-gray-700">
                            {entry.action === 'created' ? (
                              <>Created in <span className="text-indigo-600">{entry.to.replace(/^\d+-/, '').replace(/_/g, ' ')}</span></>
                            ) : (
                              <>Moved from <span className="text-gray-600">{entry.from?.replace(/^\d+-/, '').replace(/_/g, ' ')}</span> → <span className="text-indigo-600">{entry.to.replace(/^\d+-/, '').replace(/_/g, ' ')}</span></>
                            )}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">{new Date(entry.timestamp).toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
