import type { KeyboardEvent, ReactNode } from 'react';

export interface PopupProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function Popup({ open, onClose, children }: PopupProps) {
  if (!open) return null;

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') onClose();
  }

  return (
    <div
      role="dialog"
      aria-label="A greeting from Santa"
      className="card preset-filled-primary-500 animate-rise-in absolute inset-x-4 bottom-4 flex items-center gap-4 p-4"
      onKeyDown={handleKeyDown}
    >
      {children}
      <button type="button" className="btn preset-tonal" onClick={onClose}>
        Close
      </button>
    </div>
  );
}
