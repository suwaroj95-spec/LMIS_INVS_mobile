interface SimilarityBadgeProps {
  score: number;
}

export function SimilarityBadge({ score }: SimilarityBadgeProps) {
  const percent = Math.round(score * 100);
  return <span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-bold text-air-force ring-1 ring-slate-100">{percent}% ใกล้เคียง</span>;
}
