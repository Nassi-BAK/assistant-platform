import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Send, Upload, FileText, Mail, Phone, ClipboardList, FileCheck, Check, Pill, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { format, formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { triggerN8nWebhookForPatient } from "@/lib/n8n-webhook";

export const Route = createFileRoute("/_authenticated/patients/$patientId")({
  component: PatientDetail,
});

function PatientDetail() {
  const { patientId } = Route.useParams();
  const qc = useQueryClient();

  const { data: patient } = useQuery({
    queryKey: ["patient", patientId],
    queryFn: async () => {
      const { data, error } = await supabase.from("patients").select("*").eq("id", patientId).single();
      if (error) throw error;
      return data;
    },
  });

  const { data: demandes = [] } = useQuery({
    queryKey: ["demandes", patientId],
    queryFn: async () => {
      const { data, error } = await supabase.from("demandes").select("*").eq("patient_id", patientId).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: resultats = [] } = useQuery({
    queryKey: ["resultats", patientId],
    queryFn: async () => {
      const { data, error } = await supabase.from("resultats").select("*").eq("patient_id", patientId).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: prescriptions = [] } = useQuery({
    queryKey: ["prescriptions", patientId],
    queryFn: async () => {
      const { data, error } = await supabase.from("ordonnances").select("*").eq("patient_id", patientId).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["messages", patientId],
    queryFn: async () => {
      const { data, error } = await supabase.from("messages").select("*").eq("patient_id", patientId).order("created_at", { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // realtime
  useEffect(() => {
    const ch = supabase.channel(`messages-${patientId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "messages", filter: `patient_id=eq.${patientId}` },
        () => qc.invalidateQueries({ queryKey: ["messages", patientId] }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [patientId, qc]);

  // mark patient messages as read
  useEffect(() => {
    supabase.from("messages").update({ statut: "lu" }).eq("patient_id", patientId).neq("statut", "lu").then(() => {});
  }, [patientId]);

  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages.length]);

  async function send() {
    const content = text.trim();
    if (!content) return;
    setText("");
    const { error } = await supabase.from("messages").insert({ patient_id: patientId, sender: "assistant", contenu: content, statut: "envoye" });
    if (error) { toast.error(error.message); setText(content); return; }
    void triggerN8nWebhookForPatient(patientId, { event: "message_sent", sender: "assistant", contenu: content });
  }

  // results upload
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function uploadResult(file: File) {
    setUploading(true);
    const path = `${patientId}/${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage.from("lab-results").upload(path, file);
    if (upErr) { setUploading(false); toast.error(upErr.message); return; }
    const { data: pub } = supabase.storage.from("lab-results").getPublicUrl(path);
    const { error } = await supabase.from("resultats").insert({
      patient_id: patientId,
      fichier_url: pub.publicUrl,
      statut: "envoye",
      pret_a_envoyer: true,
    });
    setUploading(false);
    if (error) return toast.error(error.message);
    toast.success("Result uploaded");
    void triggerN8nWebhookForPatient(patientId, { event: "result_uploaded", fichier_url: pub.publicUrl });
    if (fileRef.current) fileRef.current.value = "";
    qc.invalidateQueries({ queryKey: ["resultats", patientId] });
  }

  async function markReady(id: string) {
    const result = resultats.find((r) => r.id === id);
    const { error } = await supabase.from("resultats").update({ statut: "envoye", pret_a_envoyer: true }).eq("id", id);
    if (error) return toast.error(error.message);
    void triggerN8nWebhookForPatient(patientId, { event: "result_ready", result_id: id, fichier_url: result?.fichier_url });
    qc.invalidateQueries({ queryKey: ["resultats", patientId] });
  }

  if (!patient) {
    return <div className="p-6 text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="p-4 lg:p-6 space-y-4">
      <Link to="/patients" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to patients
      </Link>

      <div className="grid lg:grid-cols-[1fr_1.1fr] gap-4 lg:gap-6">
        {/* LEFT */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xl font-semibold">
                  {patient.nom?.[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg font-semibold">{patient.nom}</h2>
                  <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                    {patient.telephone && <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{patient.telephone}</p>}
                    {patient.email && <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" />{patient.email}</p>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Medical history</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground whitespace-pre-wrap">
              {patient.medical_history || "No medical history recorded."}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2"><ClipboardList className="h-4 w-4" /> Requests</CardTitle>
            </CardHeader>
            <CardContent>
              {demandes.length === 0 ? (
                <p className="text-sm text-muted-foreground">No requests yet.</p>
              ) : (
                <ul className="space-y-2">
                  {demandes.map((d) => (
                    <li key={d.id ?? `${d.patient_id}-${d.created_at}`} className="flex items-center justify-between border rounded-lg p-3">
                      <div className="flex-1 min-w-0">
                        {d.test_type && <p className="text-sm font-medium">{d.test_type}</p>}
                        <p className="text-xs text-muted-foreground">{format(new Date(d.created_at), "PP")}</p>
                        {d.priorite && <p className="text-xs text-muted-foreground">Priorité : {d.priorite}</p>}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {d.ordonnance_url && (
                          <a
                            href={d.ordonnance_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            <Download className="h-3 w-3" /> Ordonnance
                          </a>
                        )}
                        <Badge variant="outline">{d.statut ?? d.status}</Badge>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Pill className="h-4 w-4" /> Prescriptions</CardTitle></CardHeader>
            <CardContent>
              {prescriptions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No prescriptions yet.</p>
              ) : (
                <ul className="space-y-2">
                  {prescriptions.map((p) => (
                    <li key={p.id} className="flex items-center justify-between border rounded-lg p-3 hover:bg-muted/50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Pill className="h-4 w-4 text-primary shrink-0" />
                          <p className="text-sm font-medium">Prescription</p>
                          <Badge className={p.priorite === "urgente" ? "bg-red-100 text-red-800" : p.priorite === "importante" ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"}>
                            {p.priorite}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{format(new Date(p.created_at), "PP")}</p>
                        {p.date_remise && <p className="text-xs text-muted-foreground">📅 Delivery: {format(new Date(p.date_remise), "PP")}</p>}
                      </div>
                      {p.ordonnance_url && (
                        <a 
                          href={p.ordonnance_url} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="ml-2 inline-flex items-center gap-1 text-xs text-primary hover:underline whitespace-nowrap"
                        >
                          <Download className="h-3 w-3" /> Download
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><FileCheck className="h-4 w-4" /> Results</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 border rounded-lg p-3 bg-muted/30">
                <div className="flex items-center gap-2">
                  <Input ref={fileRef} type="file" accept="application/pdf" onChange={(e) => {
                    const f = e.target.files?.[0]; if (f) uploadResult(f);
                  }} disabled={uploading} />
                  <Button type="button" variant="outline" disabled={uploading}><Upload className="h-4 w-4" /></Button>
                </div>
              </div>
              {resultats.length === 0 ? (
                <p className="text-sm text-muted-foreground">No results yet.</p>
              ) : (
                <ul className="space-y-2">
                  {resultats.map((r) => (
                    <li key={r.id} className="flex items-center justify-between border rounded-lg p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="h-4 w-4 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{r.fichier_url?.split("/").pop() ?? "Résultat"}</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(r.created_at), "PP")}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={r.statut === "envoye" ? "bg-success/15 text-success border-success/30" : ""}>{r.statut ?? "—"}</Badge>
                        {r.statut !== "envoye" && (
                          <Button size="sm" variant="outline" onClick={() => markReady(r.id)}><Check className="h-3 w-3" /></Button>
                        )}
                        {r.fichier_url && (
                          <a href={r.fichier_url} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">Download</a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT chat */}
        <Card className="flex flex-col h-[calc(100vh-9rem)] overflow-hidden">
          <CardHeader className="border-b py-3">
            <CardTitle className="text-base flex items-center justify-between">
              <span>Conversation</span>
              <span className="text-xs font-normal text-muted-foreground">{patient.nom}</span>
            </CardTitle>
          </CardHeader>
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[image:radial-gradient(circle_at_1px_1px,_var(--color-border)_1px,_transparent_0)] [background-size:18px_18px]">
            {messages.length === 0 && (
              <p className="text-center text-sm text-muted-foreground mt-10">No messages yet. Start the conversation below.</p>
            )}
            {messages.map((m) => {
              const me = m.sender === "assistant";
              return (
                <div key={m.id} className={`flex ${me ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[78%] rounded-2xl px-3.5 py-2 shadow-sm text-sm ${me ? "bg-chat-assistant text-foreground rounded-br-sm" : "bg-chat-patient text-foreground rounded-bl-sm border"}`}>
                    <p className="whitespace-pre-wrap break-words">{m.contenu}</p>
                    <p className="text-[10px] text-muted-foreground mt-1 text-right">{formatDistanceToNow(new Date(m.created_at), { addSuffix: true })}</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="border-t p-3 bg-card">
            <div className="flex items-end gap-2">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Type a message…"
                rows={1}
                className="min-h-10 max-h-32 resize-none"
              />
              <Button onClick={send} size="icon" className="shrink-0"><Send className="h-4 w-4" /></Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
