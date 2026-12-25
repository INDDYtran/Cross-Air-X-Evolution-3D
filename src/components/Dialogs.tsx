import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Save, Trash2, X } from 'lucide-react';

interface SaveDialogProps {
  open: boolean;
  initialName: string;
  mode: 'new' | 'update';
  onCancel: () => void;
  onSave: (name: string) => void;
}

export function SaveDialog({ open, initialName, mode, onCancel, onSave }: SaveDialogProps) {
  const [name, setName] = useState(initialName);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const inputId = useId();

  useEffect(() => {
    if (!open) return;
    setName(initialName);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 40);
    return () => window.clearTimeout(timer);
  }, [open, initialName]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.replace(/\s+/g, ' ').trim();
    if (!trimmed) return;
    onSave(trimmed.slice(0, 36));
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <form
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={handleSubmit}
      >
        <button type="button" className="modal-close" onClick={onCancel} aria-label="Dialog schließen">
          <X size={17} />
        </button>
        <div className="modal-icon">
          <Save size={21} />
        </div>
        <h2 id={titleId}>{mode === 'new' ? 'Crosshair speichern' : 'Crosshair aktualisieren'}</h2>
        <p>
          {mode === 'new'
            ? 'Gib deinem Design einen Namen. Es wird lokal in deiner Bibliothek gespeichert.'
            : 'Dein eigenes Crosshair wird mit dem aktuellen Design überschrieben.'}
        </p>
        <label className="modal-label" htmlFor={inputId}>
          Name
        </label>
        <input
          ref={inputRef}
          id={inputId}
          className="text-input"
          value={name}
          maxLength={36}
          onChange={(event) => setName(event.target.value)}
          placeholder="z. B. Ranked Cross"
          autoComplete="off"
          spellCheck={false}
        />
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Abbrechen
          </button>
          <button type="submit" className="btn btn-primary" disabled={name.trim().length === 0}>
            <Save size={16} />
            {mode === 'new' ? 'Speichern' : 'Aktualisieren'}
          </button>
        </div>
      </form>
    </div>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  name: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({ open, name, onCancel, onConfirm }: ConfirmDialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="modal-card" role="alertdialog" aria-modal="true" aria-labelledby={titleId}>
        <button type="button" className="modal-close" onClick={onCancel} aria-label="Dialog schließen">
          <X size={17} />
        </button>
        <div className="modal-icon modal-icon-danger">
          <Trash2 size={21} />
        </div>
        <h2 id={titleId}>Crosshair löschen?</h2>
        <p>
          „{name}“ wird dauerhaft aus deiner Bibliothek entfernt. Das lässt sich nicht rückgängig machen.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel} autoFocus>
            Abbrechen
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm}>
            <Trash2 size={16} />
            Löschen
          </button>
        </div>
      </div>
    </div>
  );
}
