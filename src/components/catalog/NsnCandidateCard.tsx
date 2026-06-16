import type { MaterialMatch } from "@/lib/types";
import { SimilarityBadge } from "./SimilarityBadge";

interface NsnCandidateCardProps {
  match: MaterialMatch;
  onSelect: () => void;
}

export function NsnCandidateCard({ match, onSelect }: NsnCandidateCardProps) {
  return (
    <button type="button" onClick={onSelect} className="w-full rounded-lg border border-slate-100 bg-white/96 p-3 text-left shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-navy">{match.material.itemNameTh}</p>
          <p className="mt-1 text-xs text-slate-500">NSN {match.material.nsn}</p>
          <p className="mt-1 text-xs text-air-force">{match.reason}</p>
        </div>
        <SimilarityBadge score={match.score} />
      </div>
    </button>
  );
}
