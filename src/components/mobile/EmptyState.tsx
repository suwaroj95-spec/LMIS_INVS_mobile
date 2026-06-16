interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="animate-slide-up rounded-lg border border-dashed border-slate-200 bg-white/90 p-5 text-center shadow-sm">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-lg bg-slate-50 text-xl text-air-force">⌕</div>
      <h3 className="text-base font-bold text-navy">{title}</h3>
      <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
      {actionLabel && onAction ? (
        <button type="button" onClick={onAction} className="mt-4 min-h-11 rounded-lg bg-navy px-4 text-sm font-bold text-white">
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
