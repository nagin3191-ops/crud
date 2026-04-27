import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Search, QrCode as QrIcon, Edit, Trash2, Download } from "lucide-react";
import { z } from "zod";
import { AppLayout } from "@/components/AppLayout";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { exportToPDF, exportToExcel } from "@/lib/export";
import { generateCowQR, cowPublicUrl } from "@/lib/qr";

export const Route = createFileRoute("/cows")({
  component: () => (
    <RequireAuth>
      <AppLayout title="Cows">
        <CowsPage />
      </AppLayout>
    </RequireAuth>
  ),
});

interface Cow {
  id: string; name: string; breed: string; age: number;
  health_status: string; notes: string | null;
}

const HEALTH = ["Healthy", "Sick", "Under Treatment"] as const;

const schema = z.object({
  name: z.string().trim().min(1, "Name required").max(80),
  breed: z.string().trim().min(1, "Breed required").max(80),
  age: z.coerce.number().int().min(0).max(50),
  health_status: z.enum(HEALTH),
  notes: z.string().max(500).optional(),
});

function CowsPage() {
  const { user, isAdmin } = useAuth();
  const [cows, setCows] = useState<Cow[]>([]);
  const [search, setSearch] = useState("");
  const [healthFilter, setHealthFilter] = useState<string>("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Cow | null>(null);
  const [qrCow, setQrCow] = useState<Cow | null>(null);
  const [qrUrl, setQrUrl] = useState<string>("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const load = async () => {
    const { data, error } = await supabase.from("cows").select("*").order("created_at", { ascending: false });
    if (error) { toast.error(error.message); return; }
    setCows(data ?? []);
  };

  useEffect(() => { if (user) load(); }, [user]);

  const filtered = cows.filter((c) => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.breed.toLowerCase().includes(search.toLowerCase());
    const matchHealth = healthFilter === "all" || c.health_status === healthFilter;
    return matchSearch && matchHealth;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const onSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      name: fd.get("name"),
      breed: fd.get("breed"),
      age: fd.get("age"),
      health_status: fd.get("health_status"),
      notes: fd.get("notes") || undefined,
    });
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }

    if (editing) {
      const { error } = await supabase.from("cows").update(parsed.data).eq("id", editing.id);
      if (error) return toast.error(error.message);
      toast.success("Cow updated");
    } else {
      const { error } = await supabase.from("cows").insert({ ...parsed.data, owner_id: user.id });
      if (error) return toast.error(error.message);
      toast.success("Cow added");
    }
    setOpen(false); setEditing(null); load();
  };

  const onDelete = async (id: string) => {
    if (!confirm("Delete this cow and all its milk records?")) return;
    const { error } = await supabase.from("cows").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); load();
  };

  const showQR = async (cow: Cow) => {
    setQrCow(cow);
    setQrUrl(await generateCowQR(cow.id));
  };

  const exportRows = filtered.map((c) => ({
    Name: c.name, Breed: c.breed, Age: c.age, Status: c.health_status, ID: c.id,
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 flex-1 min-w-[280px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search name or breed…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-9" />
          </div>
          <Select value={healthFilter} onValueChange={(v) => { setHealthFilter(v); setPage(1); }}>
            <SelectTrigger className="w-[170px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {HEALTH.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportToPDF("Cows", ["Name","Breed","Age","Status","ID"], exportRows)}>
            <Download className="h-4 w-4 mr-1" /> PDF
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportToExcel("Cows", exportRows)}>
            <Download className="h-4 w-4 mr-1" /> Excel
          </Button>
          {isAdmin && (
            <Button onClick={() => { setEditing(null); setOpen(true); }}>
              <Plus className="h-4 w-4 mr-1" /> Add Cow
            </Button>
          )}
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-[var(--shadow-sm)]">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Breed</th>
                <th className="px-4 py-3 font-medium">Age</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                  No cows yet. {isAdmin && "Click \"Add Cow\" to get started."}
                </td></tr>
              )}
              {paged.map((c) => (
                <tr key={c.id} className="border-t border-border hover:bg-secondary/30">
                  <td className="px-4 py-3">
                    <Link to="/cow/$id" params={{ id: c.id }} className="font-medium hover:text-primary">{c.name}</Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{c.breed}</td>
                  <td className="px-4 py-3 text-muted-foreground">{c.age}y</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-1 rounded-md font-medium ${
                      c.health_status === "Healthy" ? "bg-success/15 text-success" :
                      c.health_status === "Sick" ? "bg-destructive/15 text-destructive" :
                      "bg-warning/15 text-warning"
                    }`}>{c.health_status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => showQR(c)} title="QR Code">
                        <QrIcon className="h-4 w-4" />
                      </Button>
                      {isAdmin && <>
                        <Button variant="ghost" size="icon" onClick={() => { setEditing(c); setOpen(true); }} title="Edit">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => onDelete(c.id)} title="Delete">
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">Page {page} of {totalPages} • {filtered.length} cows</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</Button>
              <Button size="sm" variant="outline" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit cow" : "Add new cow"}</DialogTitle></DialogHeader>
          <form onSubmit={onSave} className="space-y-3" key={editing?.id ?? "new"}>
            <div><Label>Name</Label><Input name="name" defaultValue={editing?.name ?? ""} required maxLength={80} /></div>
            <div><Label>Breed</Label><Input name="breed" defaultValue={editing?.breed ?? ""} required maxLength={80} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Age (years)</Label><Input name="age" type="number" min={0} max={50} defaultValue={editing?.age ?? 1} required /></div>
              <div>
                <Label>Health</Label>
                <Select name="health_status" defaultValue={editing?.health_status ?? "Healthy"}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {HEALTH.map((h) => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                  </SelectContent>
                </Select>
                <input type="hidden" name="health_status" defaultValue={editing?.health_status ?? "Healthy"} />
              </div>
            </div>
            <div><Label>Notes</Label><Textarea name="notes" defaultValue={editing?.notes ?? ""} maxLength={500} rows={2} /></div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">{editing ? "Save changes" : "Add cow"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!qrCow} onOpenChange={(o) => !o && setQrCow(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>QR Code — {qrCow?.name}</DialogTitle></DialogHeader>
          {qrUrl && (
            <div className="space-y-3 text-center">
              <img src={qrUrl} alt="QR" className="mx-auto rounded-lg border" />
              <p className="text-xs text-muted-foreground break-all">{qrCow && cowPublicUrl(qrCow.id)}</p>
              <a href={qrUrl} download={`cow-${qrCow?.name}-qr.png`}>
                <Button variant="outline" className="w-full"><Download className="h-4 w-4 mr-1" /> Download PNG</Button>
              </a>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
