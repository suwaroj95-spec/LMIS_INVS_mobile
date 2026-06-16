import type { MaterialMatch } from "@/lib/types";
import { SimilarityBadge } from "./SimilarityBadge";

interface MaterialCardProps {
  match: MaterialMatch;
  onSelect: () => void;
}

export function MaterialCard({ match, onSelect }: MaterialCardProps) {
  const { material } = match;

  return (
    <article className="animate-slide-up rounded-lg border border-slate-100 bg-white/96 p-4 shadow-[0_6px_18px_rgba(15,23,42,0.05)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-base font-bold leading-6 text-navy">{material.itemNameTh}</h3>
          <p className="mt-1 text-xs font-semibold text-slate-500">NSN {material.nsn}</p>
        </div>
        <SimilarityBadge score={match.score} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">FSC {material.fsc}</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">FSG {material.fsg}</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">{material.unit}</span>
      </div>
      <p className="mt-3 text-xs text-slate-500">{match.reason}</p>
        <button type="button" onClick={onSelect} className="mt-4 min-h-11 w-full rounded-lg bg-navy text-sm font-bold text-white shadow-sm">
        เลือกพัสดุ
      </button>
    </article>
  );
}
