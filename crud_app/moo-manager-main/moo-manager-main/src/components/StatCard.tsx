import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  variant?: "primary" | "warm" | "success" | "muted";
}

const variants = {
  primary: "bg-[image:var(--gradient-primary)] text-primary-foreground",
  warm: "bg-[image:var(--gradient-warm)] text-accent-foreground",
  success: "bg-success text-success-foreground",
  muted: "bg-card text-card-foreground border border-border",
};

export function StatCard({ label, value, hint, icon: Icon, variant = "muted" }: Props) {
  return (
    <div
      className={cn(
        "rounded-xl p-5 shadow-[var(--shadow-md)] transition-transform hover:-translate-y-0.5",
        variants[variant]
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className={cn("text-xs uppercase tracking-wider font-medium opacity-80")}>{label}</p>
          <p className="font-display text-3xl font-bold mt-2">{value}</p>
          {hint && <p className="text-xs mt-1 opacity-75">{hint}</p>}
        </div>
        <div className={cn("rounded-lg p-2", variant === "muted" ? "bg-secondary" : "bg-white/15")}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
