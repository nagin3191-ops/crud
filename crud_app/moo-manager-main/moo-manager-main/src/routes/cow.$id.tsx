import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { ArrowLeft, Sprout, Calendar, Activity } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ThemeProvider } from "@/lib/theme";

export const Route = createFileRoute("/cow/$id")({
  component: PublicCowPage,
});

interface Cow {
  id: string; name: string; breed: string; age: number;
  health_status: string; notes: string | null;
}
interface Milk { id: string; date: string; liters: number; }

function PublicCowPage() {
  const { id } = Route.useParams();
  const [cow, setCow] = useState<Cow | null>(null);
  const [milk, setMilk] = useState<Milk[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: cowData } = await supabase.from("cows").select("*").eq("id", id).maybeSingle();
      if (!cowData) { setNotFound(true); setLoading(false); return; }
      setCow(cowData);
      const { data: milkData } = await supabase.from("milk_records").select("id,date,liters").eq("cow_id", id).order("date", { ascending: false }).limit(30);
      setMilk(milkData ?? []);
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Loading…</div>;
  }
  if (notFound || !cow) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-6xl mb-3">🐄❓</p>
          <h1 className="font-display text-2xl font-bold">Cow not found</h1>
          <p className="text-muted-foreground mt-1">This QR code doesn't match any cow in the system.</p>
        </div>
      </div>
    );
  }

  const total = milk.reduce((s, r) => s + Number(r.liters), 0);
  const avg = milk.length ? total / milk.length : 0;
  const statusColor = cow.health_status === "Healthy" ? "bg-success text-success-foreground" :
    cow.health_status === "Sick" ? "bg-destructive text-destructive-foreground" :
    "bg-warning text-warning-foreground";

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background">
        <div className="bg-[image:var(--gradient-hero)] px-4 py-12 text-primary-foreground">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-4 text-sm opacity-80">
              <Link to="/" className="flex items-center gap-1 hover:underline">
                <ArrowLeft className="h-3 w-3" /> CowFarm
              </Link>
            </div>
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">🐄</div>
              <div className="flex-1">
                <h1 className="font-display text-3xl font-bold">{cow.name}</h1>
                <p className="opacity-90 mt-1">{cow.breed} • {cow.age} years old</p>
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${statusColor}`}>{cow.health_status}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
          {cow.notes && (
            <div className="bg-card border border-border rounded-xl p-4 shadow-[var(--shadow-sm)]">
              <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Notes</p>
              <p className="text-sm">{cow.notes}</p>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <Sprout className="h-5 w-5 mx-auto text-primary mb-1" />
              <p className="font-display text-xl font-bold">{milk.length}</p>
              <p className="text-xs text-muted-foreground">Records</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <Activity className="h-5 w-5 mx-auto text-primary mb-1" />
              <p className="font-display text-xl font-bold">{total.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">Total L</p>
            </div>
            <div className="bg-card border border-border rounded-xl p-4 text-center">
              <Calendar className="h-5 w-5 mx-auto text-primary mb-1" />
              <p className="font-display text-xl font-bold">{avg.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">Avg L</p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl shadow-[var(--shadow-sm)] overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <h3 className="font-display font-bold">Milk History</h3>
              <p className="text-xs text-muted-foreground">Last 30 records</p>
            </div>
            {milk.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">No milk records yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {milk.map((r) => (
                  <li key={r.id} className="flex items-center justify-between px-4 py-3 text-sm">
                    <span>{format(new Date(r.date), "EEE, MMM d, yyyy")}</span>
                    <span className="font-display font-bold text-primary">{Number(r.liters).toFixed(1)} L</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <p className="text-center text-xs text-muted-foreground pt-2">
            ID: <span className="font-mono">{cow.id}</span>
          </p>
        </div>
      </div>
    </ThemeProvider>
  );
}
