import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, ExternalLink, Plus, Download, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/prescriptions")({
  component: PrescriptionsPage,
});

function PrescriptionsPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ 
    patient_id: "", 
    ordonnance_url: "",
    priorite: "normale",
    date_remise: ""
  });

  const { data: prescriptions = [] } = useQuery({
    queryKey: ["all-prescriptions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("demandes")
        .select("*, patients(nom)")
        .not("ordonnance_url", "is", null)
        .neq("ordonnance_url", "")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Array<{
        id: string;
        ordonnance_url: string;
        priorite: string | null;
        statut: string | null;
        status: string | null;
        test_type: string | null;
        date_remise: string | null;
        created_at: string;
        patient_id: string;
        patients: { nom: string | null } | null;
      }>;
    },
  });

  const { data: patients = [] } = useQuery({
    queryKey: ["patients-for-prescriptions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("patients")
        .select("id, nom")
        .order("nom", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  async function addPrescription() {
    if (!form.patient_id) {
      toast.error("Please select a patient");
      return;
    }
    if (!form.ordonnance_url.trim()) {
      toast.error("URL is required");
      return;
    }

    const { error } = await supabase.from("demandes").insert({
      patient_id: form.patient_id,
      ordonnance_url: form.ordonnance_url.trim(),
      priorite: form.priorite,
      statut: "en_attente",
      ...(form.date_remise ? { date_remise: form.date_remise } : {}),
    });

    if (error) return toast.error(error.message);
    toast.success("Prescription added successfully");
    setForm({ patient_id: "", ordonnance_url: "", priorite: "normale", date_remise: "" });
    setOpen(false);
    qc.invalidateQueries({ queryKey: ["all-prescriptions"] });
  }

  const getPriorityColor = (priorite: string) => {
    switch (priorite) {
      case "urgente":
        return "bg-red-100 text-red-800";
      case "importante":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Prescriptions</h1>
          <p className="text-muted-foreground text-sm mt-1">Medical prescriptions & medications for patients.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4" /> Add prescription</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Prescription</DialogTitle></DialogHeader>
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
                <Label>Prescription URL</Label>
                <Input
                  value={form.ordonnance_url}
                  onChange={(e) => setForm({ ...form, ordonnance_url: e.target.value })}
                  placeholder="https://example.com/prescription.pdf"
                  type="url"
                />
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={form.priorite} onValueChange={(value) => setForm({ ...form, priorite: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normale">Normal</SelectItem>
                    <SelectItem value="importante">Important</SelectItem>
                    <SelectItem value="urgente">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Delivery Date (optional)</Label>
                <Input
                  value={form.date_remise}
                  onChange={(e) => setForm({ ...form, date_remise: e.target.value })}
                  type="date"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={addPrescription}>Add Prescription</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">All prescriptions</CardTitle></CardHeader>
        <CardContent>
          {prescriptions.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertCircle className="h-4 w-4" />
              No prescriptions uploaded yet.
            </div>
          ) : (
            <ul className="divide-y">
              {prescriptions.map((p) => (
                <li key={p.id ?? `${p.patient_id}-${p.ordonnance_url}`} className="flex items-center justify-between py-4 gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm truncate">{p.patients?.nom || "Unknown Patient"}</p>
                        <Link
                          to="/patients/$patientId"
                          params={{ patientId: p.patient_id }}
                          className="text-xs text-primary hover:underline shrink-0"
                        >
                          View patient
                        </Link>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        {p.created_at && (
                          <p className="text-xs text-muted-foreground">
                            {p.test_type && `${p.test_type} · `}
                            {format(new Date(p.created_at), "PP")}
                          </p>
                        )}
                        {p.priorite && (
                          <Badge className={getPriorityColor(p.priorite)} variant="outline">
                            {p.priorite}
                          </Badge>
                        )}
                        {(p.statut ?? p.status) && (
                          <Badge variant="outline">{p.statut ?? p.status}</Badge>
                        )}
                      </div>
                      {p.date_remise && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Delivery: {format(new Date(p.date_remise), "PP")}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={p.ordonnance_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                    >
                      <Download className="h-4 w-4" />
                      <span className="hidden sm:inline">Ordonnance</span>
                    </a>
                    <a
                      href={p.ordonnance_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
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
