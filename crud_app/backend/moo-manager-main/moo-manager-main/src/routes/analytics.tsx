import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { format, subDays, parseISO } from "date-fns";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { AppLayout } from "@/components/AppLayout";
import { RequireAuth } from "@/components/RequireAuth";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/analytics")({
  component: () => (
    <RequireAuth>
      <AppLayout title="Analytics">
        <AnalyticsPage />
      </AppLayout>
    </RequireAuth>
  ),
});

interface DailyPoint { date: string; liters: number; income: number; }
interface CowPoint { name: string; liters: number; }

function AnalyticsPage() {
  const { user } = useAuth();
  const [daily, setDaily] = useState<DailyPoint[]>([]);
  const [byCow, setByCow] = useState<CowPoint[]>([]);
  const [price, setPrice] = useState(0);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const since = format(subDays(new Date(), 29), "yyyy-MM-dd");
      const [milkRes, settingsRes, cowsRes] = await Promise.all([
        supabase.from("milk_records").select("date,liters,cow_id").gte("date", since),
        supabase.from("settings").select("milk_price").maybeSingle(),
        supabase.from("cows").select("id,name"),
      ]);
      const p = Number(settingsRes.data?.milk_price ?? 0);
      setPrice(p);
      const records = milkRes.data ?? [];
      const cows = cowsRes.data ?? [];

      // Daily aggregate over last 30 days
      const map = new Map<string, number>();
      for (let i = 29; i >= 0; i--) {
        const d = format(subDays(new Date(), i), "yyyy-MM-dd");
        map.set(d, 0);
      }
      records.forEach((r) => map.set(r.date, (map.get(r.date) ?? 0) + Number(r.liters)));
      setDaily(Array.from(map.entries()).map(([date, liters]) => ({
        date: format(parseISO(date), "MMM d"),
        liters: Number(liters.toFixed(1)),
        income: Number((liters * p).toFixed(0)),
      })));

      // Cow comparison
      const cowMap = new Map<string, number>();
      cows.forEach((c) => cowMap.set(c.id, 0));
      records.forEach((r) => cowMap.set(r.cow_id, (cowMap.get(r.cow_id) ?? 0) + Number(r.liters)));
      setByCow(cows.map((c) => ({ name: c.name, liters: Number((cowMap.get(c.id) ?? 0).toFixed(1)) })).sort((a, b) => b.liters - a.liters).slice(0, 10));
    })();
  }, [user]);

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-xl p-6 shadow-[var(--shadow-sm)]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-bold">Milk Production — Last 30 Days</h3>
            <p className="text-sm text-muted-foreground">Daily liters across the herd</p>
          </div>
        </div>
        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={daily}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.85 0.01 95)" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
              <Legend />
              <Line type="monotone" dataKey="liters" stroke="oklch(0.48 0.13 155)" strokeWidth={2.5} dot={false} name="Liters" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6 shadow-[var(--shadow-sm)]">
          <h3 className="font-display text-lg font-bold mb-1">Income — Last 30 Days</h3>
          <p className="text-sm text-muted-foreground mb-4">At ₹{price}/L</p>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.85 0.01 95)" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Bar dataKey="income" fill="oklch(0.78 0.14 75)" radius={[6, 6, 0, 0]} name="₹" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 shadow-[var(--shadow-sm)]">
          <h3 className="font-display text-lg font-bold mb-1">Top Producing Cows</h3>
          <p className="text-sm text-muted-foreground mb-4">Liters in last 30 days</p>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCow} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.85 0.01 95)" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={80} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                <Bar dataKey="liters" fill="oklch(0.48 0.13 155)" radius={[0, 6, 6, 0]} name="Liters" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
