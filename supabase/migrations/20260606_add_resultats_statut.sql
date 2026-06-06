-- Add statut and pret_a_envoyer columns to resultats
ALTER TABLE public.resultats ADD COLUMN IF NOT EXISTS statut text DEFAULT 'brouillon';
ALTER TABLE public.resultats ADD COLUMN IF NOT EXISTS pret_a_envoyer boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS resultats_pret_a_envoyer_idx ON public.resultats(pret_a_envoyer) WHERE pret_a_envoyer = true;
