import { Link, useLocation } from "@tanstack/react-router";
import { LayoutDashboard, Cog, Milk, QrCode, BarChart3, Sprout } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/dashboard", label: "Home", icon: LayoutDashboard },
  { to: "/cows", label: "Cows", icon: Sprout },
  { to: "/milk", label: "Milk", icon: Milk },
  { to: "/analytics", label: "Stats", icon: BarChart3 },
  { to: "/scan", label: "Scan", icon: QrCode },
  { to: "/settings", label: "Settings", icon: Cog },
] as const;

export function MobileNav() {
  const location = useLocation();
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-card border-t border-border z-40">
      <div className="grid grid-cols-6">
        {items.map((it) => {
          const active = location.pathname === it.to || location.pathname.startsWith(it.to + "/");
          return (
            <Link
              key={it.to}
              to={it.to}
              className={cn(
                "flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <it.icon className="h-5 w-5" />
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
