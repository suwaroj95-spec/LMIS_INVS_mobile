export type AppView = "home" | "queues" | "approval" | "search" | "profile";

interface BottomNavProps {
  active: AppView;
  onNavigate: (view: AppView) => void;
}

const items: Array<{ view: AppView; label: string; icon: string }> = [
  { view: "home", label: "Dashboard", icon: "⌂" },
  { view: "queues", label: "Queue", icon: "▤" },
  { view: "approval", label: "Approval", icon: "✓" },
  { view: "search", label: "Search", icon: "⌕" },
  { view: "profile", label: "Profile", icon: "◎" }
];

export function BottomNav({ active, onNavigate }: BottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/96 px-3 pb-3 pt-2 shadow-[0_-8px_22px_rgba(15,23,42,0.06)] backdrop-blur lg:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        {items.map((item) => {
          const isActive = active === item.view;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              className={`flex min-h-14 flex-col items-center justify-center rounded-lg text-xs font-semibold transition ${
                isActive ? "bg-navy text-white shadow-glow" : "text-slate-500"
              }`}
              title={item.label}
            >
              <span className="text-lg leading-none">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function DesktopNav({ active, onNavigate }: BottomNavProps) {
  return (
    <nav className="hidden lg:block">
      <div className="mx-auto max-w-6xl px-6 pt-5">
        <div className="grid grid-cols-5 gap-3 rounded-lg border border-slate-200 bg-white/92 p-2 shadow-sm">
          {items.map((item) => {
            const isActive = active === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className={`flex min-h-12 items-center justify-center gap-2 rounded-lg text-sm font-bold transition ${
                  isActive ? "bg-navy text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="text-base leading-none">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
