'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface CreateColumnModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string) => Promise<void>;
}

export function CreateColumnModal({ open, onClose, onCreate }: CreateColumnModalProps) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const reset = () => { setName(''); setError(''); };

  const handleSubmit = async () => {
    if (!name.trim()) { setError('Column name is required'); return; }
    setLoading(true);
    setError('');
    try {
      await onCreate(name.trim());
      reset();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create column');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => { reset(); onClose(); }}
      title="Add Column"
      size="sm"
    >
      <div className="flex flex-col gap-4 p-6">
        <Input
          id="col-name"
          label="Column Name *"
          placeholder="e.g. In Progress"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          error={error}
          autoFocus
        />
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={() => { reset(); onClose(); }}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Adding…' : 'Add Column'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
