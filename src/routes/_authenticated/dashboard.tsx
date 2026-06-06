import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users, ClipboardList, FileCheck, MessageCircle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow } from "date-fns";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: Dashboard,
});

function StatCard({ title, value, icon: Icon, tone }: { title: string; value: number; icon: React.ElementType; tone: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-semibold mt-2">{value}</p>
          </div>
          <div className={`h-11 w-11 rounded-lg flex items-center justify-center ${tone}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    pending: 0,
    ready: 0,
    unread: 0,
    recent: [] as Array<{ id: string; nom: string | null; created_at: string | null }>,
    recentMessages: [] as Array<{ id: string; patient_id: string; contenu: string; sender: string; created_at: string; patients?: { nom: string | null } | null }>,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        // Total patients
        const patientsRes = await supabase
          .from("patients")
          .select("id", { count: "exact", head: true });

        // Pending requests
        const pendingRes = await supabase
          .from("demandes")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending");

        // Total results (all results, not just ready)
        const readyRes = await supabase
          .from("resultats")
          .select("id", { count: "exact", head: true });

        // Unread messages from patients (using statut field)
        const unreadRes = await supabase
          .from("messages")
          .select("id", { count: "exact", head: true })
          .eq("sender", "patient")
          .neq("statut", "lu");

        // Recent patient activity
        const recentRes = await supabase
          .from("patients")
          .select("id, nom, created_at")
          .order("created_at", { ascending: false })
          .limit(5);

        // Recent messages with patient info
        const messagesRes = await supabase
          .from("messages")
          .select("id, patient_id, contenu, sender, created_at, patients(nom)")
          .order("created_at", { ascending: false })
          .limit(5);

        setStats({
          totalPatients: patientsRes.count ?? 0,
          pending: pendingRes.count ?? 0,
          ready: readyRes.count ?? 0,
          unread: unreadRes.count ?? 0,
          recent: recentRes.data ?? [],
          recentMessages: messagesRes.data ?? [],
        });
        setError(null);
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }

    loadStats();
    
    // Refresh stats every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const s = stats;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of your laboratory activity.</p>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-sm text-red-800">{error}</p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total patients" value={s.totalPatients} icon={Users} tone="bg-primary/10 text-primary" />
        <StatCard title="Pending requests" value={s.pending} icon={ClipboardList} tone="bg-warning/15 text-warning" />
        <StatCard title="Ready results" value={s.ready} icon={FileCheck} tone="bg-success/15 text-success" />
        <StatCard title="Unread messages" value={s.unread} icon={MessageCircle} tone="bg-accent text-accent-foreground" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent patient activity</CardTitle>
        </CardHeader>
        <CardContent>
          {s.recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No patients yet.</p>
          ) : (
            <ul className="divide-y">
              {s.recent.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/patients/$patientId"
                    params={{ patientId: p.id }}
                    className="flex items-center justify-between py-3 hover:bg-muted/40 px-2 -mx-2 rounded-md"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-medium">
                        {p.nom?.[0]?.toUpperCase() ?? "?"}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{p.nom}</p>
                        <p className="text-xs text-muted-foreground">
                          {p.created_at ? formatDistanceToNow(new Date(p.created_at), { addSuffix: true }) : "No date"}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent messages</CardTitle>
        </CardHeader>
        <CardContent>
          {s.recentMessages.length === 0 ? (
            <p className="text-sm text-muted-foreground">No messages yet.</p>
          ) : (
            <ul className="divide-y">
              {s.recentMessages.map((m) => {
                const patientName = (m.patients as { nom: string | null } | null)?.nom || "Unknown Patient";
                return (
                  <li key={m.id} className="py-3">
                    <Link
                      to="/messages"
                      className="flex items-start gap-3 hover:bg-muted/40 px-2 -mx-2 rounded-md py-2"
                    >
                      <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-medium flex-shrink-0 mt-0.5">
                        {patientName[0]?.toUpperCase() ?? "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-medium text-sm">{patientName}</p>
                          <p className="text-xs text-muted-foreground whitespace-nowrap">
                            {m.created_at ? formatDistanceToNow(new Date(m.created_at), { addSuffix: true }) : ""}
                          </p>
                        </div>
                        <p className="text-sm text-muted-foreground truncate mt-1">{m.contenu}</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
