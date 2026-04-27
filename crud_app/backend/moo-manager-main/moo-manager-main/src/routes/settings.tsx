import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Save, UserPlus, Trash2 } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  component: () => (
    <RequireAuth>
      <AppLayout title="Settings">
        <SettingsPage />
      </AppLayout>
    </RequireAuth>
  ),
});

interface RoleRow { user_id: string; role: string; }

function SettingsPage() {
  const { user, isAdmin, refreshRoles } = useAuth();
  const [price, setPrice] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [workerEmail, setWorkerEmail] = useState("");
  const [roles, setRoles] = useState<RoleRow[]>([]);

  const loadRoles = async () => {
    const { data } = await supabase.from("user_roles").select("user_id,role");
    setRoles(data ?? []);
  };

  useEffect(() => {
    if (!user) return;
    supabase.from("settings").select("milk_price").maybeSingle().then(({ data }) => {
      setPrice(String(data?.milk_price ?? "50"));
    });
    loadRoles();
  }, [user]);

  const savePrice = async () => {
    if (!user) return;
    const num = Number(price);
    if (isNaN(num) || num < 0 || num > 100000) return toast.error("Enter a valid price");
    setSaving(true);
    const { error } = await supabase.from("settings").upsert({ owner_id: user.id, milk_price: num, updated_at: new Date().toISOString() });
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Price updated");
  };

  const grantWorkerRole = async () => {
    toast.info("Worker management requires the user's auth ID. Ask them to sign up first, then share their account ID from the dashboard.");
  };

  return (
    <div className="max-w-2xl space-y-6">
      <section className="bg-card border border-border rounded-xl p-6 shadow-[var(--shadow-sm)]">
        <h3 className="font-display text-lg font-bold mb-1">Milk Price</h3>
        <p className="text-sm text-muted-foreground mb-4">Used to calculate daily, monthly, and yearly income.</p>
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <Label>Price per liter (₹)</Label>
            <Input type="number" min={0} step="0.5" value={price} onChange={(e) => setPrice(e.target.value)} disabled={!isAdmin} />
          </div>
          <Button onClick={savePrice} disabled={!isAdmin || saving}>
            <Save className="h-4 w-4 mr-1" /> Save
          </Button>
        </div>
        {!isAdmin && <p className="text-xs text-muted-foreground mt-2">Only administrators can change the price.</p>}
      </section>

      {isAdmin && (
        <section className="bg-card border border-border rounded-xl p-6 shadow-[var(--shadow-sm)]">
          <h3 className="font-display text-lg font-bold mb-1">Team Roles</h3>
          <p className="text-sm text-muted-foreground mb-4">Manage who can log milk entries vs. edit the farm.</p>
          <div className="space-y-2 mb-4">
            {roles.map((r, i) => (
              <div key={i} className="flex items-center justify-between py-2 px-3 bg-secondary/40 rounded-lg text-sm">
                <span className="font-mono text-xs truncate">{r.user_id}</span>
                <span className="px-2 py-0.5 rounded bg-primary text-primary-foreground text-xs font-medium uppercase">{r.role}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input placeholder="Worker email (info)" value={workerEmail} onChange={(e) => setWorkerEmail(e.target.value)} />
            <Button variant="outline" onClick={grantWorkerRole}><UserPlus className="h-4 w-4 mr-1" /> Add</Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            New signups become admins by default. To create a worker, have them sign up, then run a manual role update — full team UI coming soon.
          </p>
        </section>
      )}

      <section className="bg-card border border-border rounded-xl p-6 shadow-[var(--shadow-sm)]">
        <h3 className="font-display text-lg font-bold mb-1">Account</h3>
        <p className="text-sm text-muted-foreground">Signed in as <span className="font-medium text-foreground">{user?.email}</span></p>
        <p className="text-xs text-muted-foreground mt-1 font-mono">User ID: {user?.id}</p>
      </section>
    </div>
  );
}
