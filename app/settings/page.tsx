'use client';

import { useState, useEffect } from 'react';
import { FolderOpen, Save, CheckCircle, Loader2 } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export default function SettingsPage() {
  const { toast } = useToast();
  const [workspacePath, setWorkspacePath] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((d) => {
        if (d.workspacePath) setWorkspacePath(d.workspacePath);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!workspacePath.trim()) {
      setError('Workspace path is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspacePath: workspacePath.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save');
      }
      setSaved(true);
      toast('Workspace path saved', 'success');
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
      toast('Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Navbar />
      <main className="flex-1 overflow-y-auto px-6 py-8">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500 mt-1">Configure your workspace directory</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
                <FolderOpen size={20} className="text-indigo-600" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-900">Workspace Directory</h2>
                <p className="text-sm text-gray-500">
                  The root folder where all boards, columns and tasks will be stored on disk
                </p>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center gap-2 py-4 text-gray-400">
                <Loader2 size={18} className="animate-spin" />
                <span className="text-sm">Loading configuration…</span>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <Input
                  id="workspace-path"
                  label="Absolute Path"
                  placeholder="/Users/you/workspace"
                  value={workspacePath}
                  onChange={(e) => { setWorkspacePath(e.target.value); setError(''); }}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                  error={error}
                />

                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <p className="text-xs text-amber-700">
                    <strong>Note:</strong> The directory will be created automatically if it does not exist.
                    Boards are stored as subfolders inside this directory.
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  {saved && (
                    <span className="flex items-center gap-1.5 text-sm text-green-600">
                      <CheckCircle size={15} /> Saved successfully
                    </span>
                  )}
                  <div className="ml-auto">
                    <Button onClick={handleSave} disabled={saving}>
                      {saving ? (
                        <><Loader2 size={14} className="animate-spin" /> Saving…</>
                      ) : (
                        <><Save size={14} /> Save Settings</>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-gray-900 mb-3">Filesystem Structure</h2>
            <p className="text-sm text-gray-500 mb-3">
              The application creates the following structure on disk:
            </p>
            <pre className="rounded-lg bg-gray-900 text-gray-100 p-4 text-xs font-mono overflow-x-auto leading-relaxed">
{`{workspace}/
└── Board_Name/              ← board (folder)
    ├── 01-Todo/             ← column (numeric prefix)
    │   └── Task_Name/       ← task (folder)
    │       ├── task.md      ← editable content
    │       ├── task.meta.json  ← metadata
    │       └── notes.md     ← extra files
    └── 02-In_Progress/`}
            </pre>
          </div>
        </div>
      </main>
    </div>
  );
}
