import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sprout, Milk, DollarSign, Activity, AlertTriangle } from "lucide-react";
import { format, startOfMonth, startOfYear } from "date-fns";
import { AppLayout } from "@/components/AppLayout";
import { RequireAuth } from "@/components/RequireAuth";
import { StatCard } from "@/components/StatCard";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard")({
  component: () => (
    <RequireAuth>
      <AppLayout title="Dashboard">
        <Dashboard />
      </AppLayout>
    </RequireAuth>
  ),
});

interface Stats {
  totalCows: number;
  sickCows: number;
  todayLiters: number;
  monthLiters: number;
  todayIncome: number;
  monthIncome: number;
  yearIncome: number;
  recent: { id: string; date: string; liters: number; cow: string }[];
  unhealthy: { id: string; name: string; status: string }[];
}

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const today = format(new Date(), "yyyy-MM-dd");
      const monthStart = format(startOfMonth(new Date()), "yyyy-MM-dd");
      const yearStart = format(startOfYear(new Date()), "yyyy-MM-dd");

      const [cowsRes, settingsRes, monthMilkRes, recentRes, yearMilkRes] = await Promise.all([
        supabase.from("cows").select("id,name,health_status"),
        supabase.from("settings").select("milk_price").maybeSingle(),
        supabase.from("milk_records").select("date,liters").gte("date", monthStart),
        supabase.from("milk_records").select("id,date,liters,cow_id,cows(name)").order("created_at", { ascending: false }).limit(5),
        supabase.from("milk_records").select("date,liters").gte("date", yearStart),
      ]);

      const cows = cowsRes.data ?? [];
      const price = Number(settingsRes.data?.milk_price ?? 0);
      const monthRecords = monthMilkRes.data ?? [];
      const yearRecords = yearMilkRes.data ?? [];
      const todayLiters = monthRecords.filter((r) => r.date === today).reduce((s, r) => s + Number(r.liters), 0);
      const monthLiters = monthRecords.reduce((s, r) => s + Number(r.liters), 0);
      const yearLiters = yearRecords.reduce((s, r) => s + Number(r.liters), 0);

      setStats({
        totalCows: cows.length,
        sickCows: cows.filter((c) => c.health_status !== "Healthy").length,
        todayLiters,
        monthLiters,
        todayIncome: todayLiters * price,
        monthIncome: monthLiters * price,
        yearIncome: yearLiters * price,
        recent: (recentRes.data ?? []).map((r) => ({
          id: r.id,
          date: r.date,
          liters: Number(r.liters),
          cow: (r.cows as { name: string } | null)?.name ?? "—",
        })),
        unhealthy: cows.filter((c) => c.health_status !== "Healthy").map((c) => ({ id: c.id, name: c.name, status: c.health_status })),
      });
    })();
  }, [user]);

  if (!stats) return <div className="text-muted-foreground">Loading farm data…</div>;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Cows" value={stats.totalCows} hint={`${stats.sickCows} need attention`} icon={Sprout} variant="primary" />
        <StatCard label="Today's Milk" value={`${stats.todayLiters.toFixed(1)} L`} hint={`${stats.monthLiters.toFixed(1)} L this month`} icon={Milk} variant="warm" />
        <StatCard label="Today's Income" value={`₹${stats.todayIncome.toFixed(0)}`} hint={`₹${stats.monthIncome.toFixed(0)} this month`} icon={DollarSign} variant="success" />
        <StatCard label="Yearly Income" value={`₹${stats.yearIncome.toFixed(0)}`} hint="Year-to-date" icon={Activity} variant="muted" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="bg-card rounded-xl p-6 border border-border shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold">Recent Milk Entries</h3>
            <Link to="/milk" className="text-xs text-primary hover:underline">View all →</Link>
          </div>
          {stats.recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No entries yet. <Link to="/milk" className="text-primary hover:underline">Add one</Link>.</p>
          ) : (
            <ul className="space-y-2">
              {stats.recent.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/50">
                  <div>
                    <p className="font-medium text-sm">{r.cow}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(r.date), "MMM d, yyyy")}</p>
                  </div>
                  <span className="font-display font-bold text-primary">{r.liters.toFixed(1)} L</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-card rounded-xl p-6 border border-border shadow-[var(--shadow-sm)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" /> Health Alerts
            </h3>
            <Link to="/cows" className="text-xs text-primary hover:underline">Manage cows →</Link>
          </div>
          {stats.unhealthy.length === 0 ? (
            <p className="text-sm text-muted-foreground">🌿 All cows are healthy!</p>
          ) : (
            <ul className="space-y-2">
              {stats.unhealthy.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-warning/10 border border-warning/20">
                  <span className="font-medium text-sm">{c.name}</span>
                  <span className="text-xs px-2 py-1 rounded bg-warning text-warning-foreground font-medium">{c.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
