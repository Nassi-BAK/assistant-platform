import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Search, Plus, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/patients")({
  component: PatientsPage,
});

function PatientsPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nom: "", telephone: "", email: "" });

  const { data: patients = [], error, isLoading, refetch } = useQuery({
    queryKey: ["patients"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(`${error.code}: ${error.message}`);
      return data;
    },
    retry: 1,
  });

  const filtered = patients.filter((p) =>
    [p.nom, p.telephone, p.email].filter(Boolean).some((v) => v!.toLowerCase().includes(q.toLowerCase()))
  );

  async function addPatient() {
    if (!form.nom.trim()) {
      toast.error("Name is required");
      return;
    }
    const { error } = await supabase.from("patients").insert({
      nom: form.nom.trim(),
      telephone: form.telephone.trim() || null,
      email: form.email.trim() || null,
    });
    if (error) return toast.error(error.message);
    toast.success("Patient added");
    setForm({ nom: "", telephone: "", email: "" });
    setOpen(false);
    qc.invalidateQueries({ queryKey: ["patients"] });
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold">Patients</h1>
          <p className="text-muted-foreground text-sm mt-1">{patients.length} total</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4" /> Add patient</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New patient</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Full name</Label>
                <Input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={addPatient}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50 p-4">
          <div className="flex gap-4">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 mb-1">Database Connection Error</h3>
              <p className="text-sm text-red-800 mb-3">
                Unable to load patients. This usually means RLS or rate limiting is enabled on your Supabase project.
              </p>
              <div className="bg-red-900/10 p-2 rounded text-xs font-mono text-red-900 mb-3 overflow-auto">
                {error?.message}
              </div>
              <div className="space-y-2 text-sm text-red-800 mb-3">
                <p className="font-medium">To fix this:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Go to <a href="https://app.supabase.com" target="_blank" rel="noopener noreferrer" className="underline font-semibold">Supabase Dashboard</a></li>
                  <li>Settings → API → Rate limiting & DDoS protection</li>
                  <li>Toggle <strong>OFF</strong> the "Anti-DDoS protection"</li>
                  <li>Click <strong>Retry</strong> button below</li>
                </ol>
              </div>
              <Button onClick={() => refetch()} size="sm" className="bg-red-600 hover:bg-red-700">
                Retry
              </Button>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b">
          <div className="relative max-w-sm">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search patients…" className="pl-9" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="text-left font-medium px-4 py-3">Name</th>
                <th className="text-left font-medium px-4 py-3">Phone</th>
                <th className="text-left font-medium px-4 py-3">Email</th>
                <th className="text-left font-medium px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={4} className="text-center py-10 text-muted-foreground">Loading patients…</td></tr>
              ) : error ? (
                <tr><td colSpan={4} className="text-center py-10 text-muted-foreground">Check error message above</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="text-center py-10 text-muted-foreground">No patients found</td></tr>
              ) : filtered.map((p) => (
                <tr key={p.id} className="border-t hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <Link to="/patients/$patientId" params={{ patientId: p.id }} className="flex items-center gap-3 font-medium hover:text-primary">
                      <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs">
                        {p.nom?.[0]?.toUpperCase() ?? "?"}
                      </div>
                      {p.nom}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{p.telephone ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.email ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.created_at ? formatDistanceToNow(new Date(p.created_at), { addSuffix: true }) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
