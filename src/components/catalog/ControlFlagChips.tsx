import type { ControlFlag } from "@/lib/types";

interface ControlFlagChipsProps {
  flags: ControlFlag[];
}

export function ControlFlagChips({ flags }: ControlFlagChipsProps) {
  if (!flags.length) {
    return <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500">ไม่มี flag ควบคุมพิเศษ</span>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {flags.map((flag) => (
        <span key={flag} className="rounded-full bg-navy/90 px-3 py-1.5 text-xs font-semibold text-white">
          {flag}
        </span>
      ))}
    </div>
  );
}
