import type { ReactNode } from "react";
import { AppSidebar } from "./AppSidebar";
import { MobileNav } from "./MobileNav";
import { ThemeToggle } from "./ThemeToggle";
import { useAuth } from "@/lib/auth-context";

export function AppLayout({ children, title }: { children: ReactNode; title: string }) {
  const { user, isAdmin } = useAuth();
  return (
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 md:px-8 border-b border-border bg-card/50 backdrop-blur flex items-center justify-between sticky top-0 z-30">
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground">{title}</h2>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden md:block text-right">
              <p className="text-xs text-muted-foreground">{isAdmin ? "Administrator" : "Worker"}</p>
              <p className="text-sm font-medium truncate max-w-[180px]">{user?.email}</p>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8">{children}</main>
      </div>
      <MobileNav />
    </div>
  );
}
