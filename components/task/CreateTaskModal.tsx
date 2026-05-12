'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';

interface CreateTaskModalProps {
  open: boolean;
  columnId: string | null;
  onClose: () => void;
  onCreate: (columnId: string, name: string, description: string, prompt: string) => Promise<void>;
}

export function CreateTaskModal({ open, columnId, onClose, onCreate }: CreateTaskModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const reset = () => { setName(''); setDescription(''); setPrompt(''); setError(''); };

  const handleSubmit = async () => {
    if (!columnId) return;
    if (!name.trim()) { setError('Task name is required'); return; }
    setLoading(true);
    setError('');
    try {
      await onCreate(columnId, name.trim(), description.trim(), prompt.trim());
      reset();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => { reset(); onClose(); }}
      title="Create Task"
      size="lg"
    >
      <div className="flex flex-col gap-4 p-6">
        <Input
          id="task-name"
          label="Task Name *"
          placeholder="e.g. Add JWT Authentication"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          error={error}
          autoFocus
        />
        <Textarea
          id="task-desc"
          label="Description"
          placeholder="What needs to be done?"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <Textarea
          id="task-prompt"
          label="Agent Prompt"
          placeholder="Prompt for the AI agent..."
          rows={5}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Creating…' : 'Create Task'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
