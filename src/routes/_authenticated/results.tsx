import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, ExternalLink, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import { triggerN8nWebhookForPatient } from "@/lib/n8n-webhook";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/results")({
  component: ResultsPage,
});

function ResultsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patient_id: "", fichier_url: "" });

  const { data: results = [] } = useQuery({
    queryKey: ["all-results"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("resultats")
        .select("*, patients(nom)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Array<{ id: string; fichier_url: string | null; created_at: string; patient_id: string; patients: { nom: string | null } | null }>;
    },
  });

  const { data: patients = [] } = useQuery({
    queryKey: ["patients-for-results"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("patients")
        .select("id, nom")
        .order("nom", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  async function addResult() {
    if (!form.patient_id) {
      toast.error("Please select a patient");
      return;
    }
    if (!form.fichier_url.trim()) {
      toast.error("URL is required");
      return;
    }

    const { error } = await supabase.from("resultats").insert({
      patient_id: form.patient_id,
      fichier_url: form.fichier_url.trim(),
      statut: "envoye",
      pret_a_envoyer: true,
    });

    if (error) return toast.error(error.message);
    toast.success("Result added successfully");
    void triggerN8nWebhookForPatient(form.patient_id, {
      event: "result_added",
      fichier_url: form.fichier_url.trim(),
    });
    setForm({ patient_id: "", fichier_url: "" });
    setOpen(false);
    qc.invalidateQueries({ queryKey: ["all-results"] });
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Results</h1>
          <p className="text-muted-foreground text-sm mt-1">All laboratory results across patients.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4" /> Add result</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Result</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Patient</Label>
                <Select value={form.patient_id} onValueChange={(value) => setForm({ ...form, patient_id: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a patient..." />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nom || "Unnamed Patient"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Result URL</Label>
                <Input
                  value={form.fichier_url}
                  onChange={(e) => setForm({ ...form, fichier_url: e.target.value })}
                  placeholder="https://example.com/result.pdf"
                  type="url"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={addResult}>Add Result</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">All results</CardTitle></CardHeader>
        <CardContent>
          {results.length === 0 ? (
            <p className="text-sm text-muted-foreground">No results uploaded yet. Open a patient to upload a PDF.</p>
          ) : (
            <ul className="divide-y">
              {results.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-3 gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{r.patients?.nom || "Unknown Patient"}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        <Link to="/patients/$patientId" params={{ patientId: r.patient_id }} className="hover:text-primary">
                          {r.patients?.nom ?? "—"}
                        </Link>
                        {" · "}
                        {format(new Date(r.created_at), "PP")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {r.fichier_url && (
                      <a href={r.fichier_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                        Download <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
