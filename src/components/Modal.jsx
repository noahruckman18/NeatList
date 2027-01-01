import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 'max-w-md',
  surface = '#FFFFFF',
  borderClass = 'border-slate-200',
  mutedText = 'text-slate-500',
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        className={`w-full ${maxWidth} max-h-[88vh] flex flex-col rounded-2xl border ${borderClass} shadow-2xl overflow-hidden`}
        style={{ backgroundColor: surface }}
      >
        <div className={`flex items-start justify-between gap-3 px-4 py-3 border-b ${borderClass} shrink-0`}>
          <div className="min-w-0">
            <h2 className="font-extrabold text-sm leading-tight">{title}</h2>
            {subtitle && <p className={`text-[11px] mt-0.5 ${mutedText}`}>{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-500/20 self-start shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">{children}</div>

        {footer && (
          <div className={`px-4 py-3 border-t ${borderClass} shrink-0`}>{footer}</div>
        )}
      </div>
    </div>
  );
}
