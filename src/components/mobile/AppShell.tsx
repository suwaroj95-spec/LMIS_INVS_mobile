import { BottomNav, DesktopNav, type AppView } from "./BottomNav";
import { MobileHeader } from "./MobileHeader";

interface AppShellProps {
  active: AppView;
  title: string;
  subtitle?: string;
  onNavigate: (view: AppView) => void;
  onBack?: () => void;
  children: React.ReactNode;
}

export function AppShell({ active, title, subtitle, onNavigate, onBack, children }: AppShellProps) {
  return (
    <div className="min-h-screen">
      <MobileHeader title={title} subtitle={subtitle} onBack={onBack} />
      <DesktopNav active={active} onNavigate={onNavigate} />
      <main className="mx-auto max-w-md px-4 pb-28 pt-4 lg:max-w-6xl lg:px-6 lg:pb-10 lg:pt-6">{children}</main>
      <BottomNav active={active} onNavigate={onNavigate} />
    </div>
  );
}
