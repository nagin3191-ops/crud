import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Plus, Download, Trash2 } from "lucide-react";
import { z } from "zod";
import { AppLayout } from "@/components/AppLayout";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { exportToPDF, exportToExcel } from "@/lib/export";

export const Route = createFileRoute("/milk")({
  component: () => (
    <RequireAuth>
      <AppLayout title="Milk Records">
        <MilkPage />
      </AppLayout>
    </RequireAuth>
  ),
});

interface MilkRow {
  id: string; date: string; liters: number; cow_id: string;
  cows: { name: string } | null;
}

const schema = z.object({
  cow_id: z.string().uuid("Select a cow"),
  date: z.string().min(1),
  liters: z.coerce.number().min(0).max(200),
});

function MilkPage() {
  const { user, isAdmin } = useAuth();
  const [records, setRecords] = useState<MilkRow[]>([]);
  const [cows, setCows] = useState<{ id: string; name: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [cowFilter, setCowFilter] = useState("all");

  const load = async () => {
    let q = supabase.from("milk_records").select("id,date,liters,cow_id,cows(name)").order("date", { ascending: false }).limit(500);
    if (from) q = q.gte("date", from);
    if (to) q = q.lte("date", to);
    if (cowFilter !== "all") q = q.eq("cow_id", cowFilter);
    const { data, error } = await q;
    if (error) return toast.error(error.message);
    setRecords((data as unknown as MilkRow[]) ?? []);
  };

  useEffect(() => {
    if (!user) return;
    supabase.from("cows").select("id,name").order("name").then(({ data }) => setCows(data ?? []));
  }, [user]);

  useEffect(() => { if (user) load(); }, [user, from, to, cowFilter]);

  const onAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      cow_id: fd.get("cow_id"),
      date: fd.get("date"),
      liters: fd.get("liters"),
    });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    const { error } = await supabase.from("milk_records").insert({ ...parsed.data, owner_id: user.id });
    if (error) return toast.error(error.message);
    toast.success("Milk entry added");
    setOpen(false); load();
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this entry?")) return;
    const { error } = await supabase.from("milk_records").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); load();
  };

  const total = records.reduce((s, r) => s + Number(r.liters), 0);
  const exportRows = records.map((r) => ({
    Date: r.date, Cow: r.cows?.name ?? "—", Liters: Number(r.liters),
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3 items-end justify-between">
        <div className="flex flex-wrap gap-3">
          <div>
            <Label className="text-xs">From</Label>
            <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-[150px]" />
          </div>
          <div>
            <Label className="text-xs">To</Label>
            <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-[150px]" />
          </div>
          <div>
            <Label className="text-xs">Cow</Label>
            <Select value={cowFilter} onValueChange={setCowFilter}>
              <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All cows</SelectItem>
                {cows.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToPDF("Milk_Records", ["Date","Cow","Liters"], exportRows)}>
            <Download className="h-4 w-4 mr-1" /> PDF
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportToExcel("Milk_Records", exportRows)}>
            <Download className="h-4 w-4 mr-1" /> Excel
          </Button>
          <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-1" /> Add Entry</Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-4 shadow-[var(--shadow-sm)] flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Showing {records.length} records</span>
        <span className="font-display font-bold text-2xl text-primary">{total.toFixed(1)} L total</span>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-[var(--shadow-sm)]">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Cow</th>
                <th className="px-4 py-3 font-medium text-right">Liters</th>
                {isAdmin && <th className="px-4 py-3 w-12"></th>}
              </tr>
            </thead>
            <tbody>
              {records.length === 0 && (
                <tr><td colSpan={isAdmin ? 4 : 3} className="px-4 py-12 text-center text-muted-foreground">No records in range.</td></tr>
              )}
              {records.map((r) => (
                <tr key={r.id} className="border-t border-border hover:bg-secondary/30">
                  <td className="px-4 py-3">{format(new Date(r.date), "MMM d, yyyy")}</td>
                  <td className="px-4 py-3 font-medium">{r.cows?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-right font-display font-semibold">{Number(r.liters).toFixed(1)}</td>
                  {isAdmin && (
                    <td className="px-4 py-3">
                      <Button variant="ghost" size="icon" onClick={() => onDelete(r.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add milk entry</DialogTitle></DialogHeader>
          <form onSubmit={onAdd} className="space-y-3">
            <div>
              <Label>Cow</Label>
              <Select name="cow_id" required>
                <SelectTrigger><SelectValue placeholder="Select a cow" /></SelectTrigger>
                <SelectContent>
                  {cows.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Date</Label><Input name="date" type="date" defaultValue={format(new Date(), "yyyy-MM-dd")} required /></div>
              <div><Label>Liters</Label><Input name="liters" type="number" step="0.1" min={0} max={200} required /></div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
