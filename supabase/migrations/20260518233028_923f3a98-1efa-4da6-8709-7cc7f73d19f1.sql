
-- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "view own profile" on public.profiles for select using (auth.uid() = id);
create policy "update own profile" on public.profiles for update using (auth.uid() = id);
create policy "insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- patients
create table if not exists public.patients (
  id uuid not null default gen_random_uuid (),
  nom text null,
  telephone text null,
  created_at timestamp without time zone null default now(),
  email text null,
  date_of_birth date null,
  gender text null,
  address text null,
  medical_history text null,
  constraint patients_pkey primary key (id),
  constraint patients_telephone_key unique (telephone)
);
alter table public.patients enable row level security;
create policy "auth read patients" on public.patients for select to authenticated using (true);
create policy "auth insert patients" on public.patients for insert to authenticated with check (true);
create policy "auth update patients" on public.patients for update to authenticated using (true);
create policy "auth delete patients" on public.patients for delete to authenticated using (true);

-- demandes
create table if not exists public.demandes (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  test_type text not null,
  status text not null default 'pending',
  notes text,
  created_at timestamptz not null default now()
);
alter table public.demandes enable row level security;
create policy "auth read demandes" on public.demandes for select to authenticated using (true);
create policy "auth insert demandes" on public.demandes for insert to authenticated with check (true);
create policy "auth update demandes" on public.demandes for update to authenticated using (true);
create policy "auth delete demandes" on public.demandes for delete to authenticated using (true);

-- resultats
create table if not exists public.resultats (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  fichier_url text,
  created_at timestamptz not null default now()
);
alter table public.resultats enable row level security;
create policy "auth read resultats" on public.resultats for select to authenticated using (true);
create policy "auth insert resultats" on public.resultats for insert to authenticated with check (true);
create policy "auth update resultats" on public.resultats for update to authenticated using (true);
create policy "auth delete resultats" on public.resultats for delete to authenticated using (true);

-- messages
create table if not exists public.messages (
  id uuid not null default gen_random_uuid(),
  patient_id uuid null,
  demande_id uuid null,
  contenu text null,
  type text null,
  direction text null,
  sender text,
  statut text null default 'envoye'::text,
  created_at timestamp without time zone null default now(),
  constraint messages_pkey primary key (id),
  constraint messages_sender_check check (sender IN ('patient','assistant')),
  constraint messages_demande_id_fkey foreign key (demande_id) references public.demandes(id) on delete set null,
  constraint messages_patient_id_fkey foreign key (patient_id) references public.patients(id) on delete cascade
);
alter table public.messages enable row level security;
create policy "auth read messages" on public.messages for select to authenticated using (true);
create policy "auth insert messages" on public.messages for insert to authenticated with check (true);
create policy "auth update messages" on public.messages for update to authenticated using (true);
create policy "auth delete messages" on public.messages for delete to authenticated using (true);

create index if not exists messages_patient_id_created_at_idx on public.messages (patient_id, created_at);
create index if not exists demandes_patient_id_idx on public.demandes (patient_id);
create index if not exists resultats_patient_id_idx on public.resultats (patient_id);

-- realtime
alter publication supabase_realtime add table public.messages;
alter table public.messages replica identity full;

-- profile trigger
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- storage bucket
insert into storage.buckets (id, name, public) values ('lab-results', 'lab-results', true) on conflict do nothing;
create policy "auth upload lab-results" on storage.objects for insert to authenticated
  with check (bucket_id = 'lab-results');
create policy "public read lab-results" on storage.objects for select using (bucket_id = 'lab-results');
create policy "auth update lab-results" on storage.objects for update to authenticated using (bucket_id = 'lab-results');
create policy "auth delete lab-results" on storage.objects for delete to authenticated using (bucket_id = 'lab-results');
