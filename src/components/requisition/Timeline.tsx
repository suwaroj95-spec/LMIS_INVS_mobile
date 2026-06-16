import type { TimelineStep } from "@/lib/types";

interface TimelineProps {
  steps: TimelineStep[];
}

export function Timeline({ steps }: TimelineProps) {
  return (
    <div className="space-y-3">
      {steps.map((step, index) => {
        const isDone = step.status === "complete";
        const isCurrent = step.status === "current";
        const isCancelled = step.status === "cancelled";

        return (
          <div key={`${step.label}-${index}`} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div
                className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${
                  isCancelled ? "bg-rose-100 text-rose-700" : isCurrent ? "bg-sky-cyan text-navy" : isDone ? "bg-navy text-white" : "bg-slate-100 text-slate-400"
                }`}
              >
                {index + 1}
              </div>
              {index < steps.length - 1 ? <div className="mt-1 h-8 w-px bg-slate-200" /> : null}
            </div>
            <div className="min-w-0 pb-2">
              <p className={`text-sm font-bold ${isCurrent ? "text-air-force" : isCancelled ? "text-rose-700" : "text-navy"}`}>{step.label}</p>
              <p className="text-xs text-slate-500">{step.date ?? "รอดำเนินการ"}</p>
              {step.note ? <p className="mt-1 text-xs text-slate-500">{step.note}</p> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
