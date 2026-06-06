-- Add prescriptions support to demandes table
ALTER TABLE public.demandes ADD COLUMN IF NOT EXISTS ordonnance_url text;
ALTER TABLE public.demandes ADD COLUMN IF NOT EXISTS priorite text DEFAULT 'normale';
ALTER TABLE public.demandes ADD COLUMN IF NOT EXISTS date_remise date;

-- Create prescriptions table for better organization
CREATE TABLE IF NOT EXISTS public.ordonnances (
  id uuid primary key default gen_random_uuid(),
  demande_id uuid references public.demandes(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  ordonnance_url text not null,
  priorite text not null default 'normale',
  date_remise date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable RLS on ordonnances
ALTER TABLE public.ordonnances ENABLE ROW LEVEL SECURITY;
CREATE POLICY "auth read ordonnances" ON public.ordonnances FOR SELECT TO authenticated USING (true);
CREATE POLICY "auth insert ordonnances" ON public.ordonnances FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "auth update ordonnances" ON public.ordonnances FOR UPDATE TO authenticated USING (true);
CREATE POLICY "auth delete ordonnances" ON public.ordonnances FOR DELETE TO authenticated USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS ordonnances_patient_id_idx ON public.ordonnances(patient_id);
CREATE INDEX IF NOT EXISTS ordonnances_demande_id_idx ON public.ordonnances(demande_id);
CREATE INDEX IF NOT EXISTS ordonnances_created_at_idx ON public.ordonnances(created_at DESC);

-- Enable realtime for ordonnances
ALTER PUBLICATION supabase_realtime ADD TABLE public.ordonnances;
ALTER TABLE public.ordonnances REPLICA IDENTITY FULL;
