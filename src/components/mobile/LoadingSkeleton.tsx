export function LoadingSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((item) => (
        <div key={item} className="rounded-lg bg-white p-4 shadow-sm">
          <div className="h-4 w-3/4 animate-shimmer rounded bg-[linear-gradient(90deg,#e2e8f0_0,#f8fafc_45%,#e2e8f0_90%)] bg-[length:480px_100%]" />
          <div className="mt-3 h-3 w-1/2 animate-shimmer rounded bg-[linear-gradient(90deg,#e2e8f0_0,#f8fafc_45%,#e2e8f0_90%)] bg-[length:480px_100%]" />
          <div className="mt-4 flex gap-2">
            <div className="h-7 w-20 animate-shimmer rounded-full bg-[linear-gradient(90deg,#e2e8f0_0,#f8fafc_45%,#e2e8f0_90%)] bg-[length:480px_100%]" />
            <div className="h-7 w-16 animate-shimmer rounded-full bg-[linear-gradient(90deg,#e2e8f0_0,#f8fafc_45%,#e2e8f0_90%)] bg-[length:480px_100%]" />
          </div>
        </div>
      ))}
    </div>
  );
}
