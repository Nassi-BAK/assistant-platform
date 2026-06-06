import { supabase } from "@/integrations/supabase/client";

const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL;

type DemandeContext = {
  ordonnance_url: string | null;
  statut: string | null;
  priorite: string | null;
  demande_id: string | null;
};

async function fetchDemandeContext(patientId: string): Promise<DemandeContext> {
  const { data } = await supabase
    .from("demandes")
    .select("*")
    .eq("patient_id", patientId);

  type DemandeRow = {
    id?: string;
    demande_id?: string;
    ordonnance_url?: string | null;
    priorite?: string | null;
    statut?: string | null;
    status?: string | null;
  };

  const rows = (data ?? []) as DemandeRow[];
  const row = rows.find((d) => d.ordonnance_url) ?? rows[0] ?? null;

  return {
    ordonnance_url: row?.ordonnance_url ?? null,
    statut: row?.statut ?? row?.status ?? null,
    priorite: row?.priorite ?? null,
    demande_id: row?.demande_id ?? row?.id ?? null,
  };
}

export async function triggerN8nWebhook(payload: Record<string, unknown>) {
  if (!WEBHOOK_URL) return;

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      console.warn(`n8n webhook failed: ${response.status}`);
    }
  } catch (error) {
    console.warn("n8n webhook error:", error);
  }
}

export async function triggerN8nWebhookForPatient(
  patientId: string,
  payload: Record<string, unknown>,
) {
  const demande = await fetchDemandeContext(patientId);
  void triggerN8nWebhook({
    ...payload,
    patient_id: patientId,
    ordonnance_url: demande.ordonnance_url,
    demande_statut: demande.statut,
    priorite: demande.priorite,
    demande_id: demande.demande_id,
  });
}
