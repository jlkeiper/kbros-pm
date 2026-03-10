import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

interface TopBarProps {
  lastRunAt: string | null;
  veraStatus: "ok" | "error" | null;
}

interface AppLayoutProps {
  children: ReactNode;
  pageTitle: string;
  topBarProps?: TopBarProps;
}

export function AppLayout({ children, pageTitle, topBarProps }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Sidebar />
      <TopBar
        pageTitle={pageTitle}
        lastRunAt={topBarProps?.lastRunAt ?? null}
        veraStatus={topBarProps?.veraStatus ?? null}
      />
      <main className="ml-[240px] mt-[56px] p-6 overflow-y-auto min-h-screen">
        {children}
      </main>
    </div>
  );
}
