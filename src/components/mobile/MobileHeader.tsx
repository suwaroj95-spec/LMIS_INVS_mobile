interface MobileHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
}

export function MobileHeader({ title, subtitle, onBack }: MobileHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-navy/95 px-4 pb-3 pt-4 text-white backdrop-blur">
      <div className="mx-auto flex max-w-md items-center gap-3 lg:max-w-6xl">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="grid h-11 w-11 place-items-center rounded-lg bg-white/10 text-xl"
            aria-label="ย้อนกลับ"
          >
            ‹
          </button>
        ) : (
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-cyan-300/15 text-sm font-bold text-sky-cyan">
            AF
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-base font-bold">{title}</p>
          {subtitle ? <p className="truncate text-xs text-blue-100">{subtitle}</p> : null}
        </div>
      </div>
    </header>
  );
}
