-- Exécutez ce script 1 fois dans Supabase : SQL Editor > New query > Run.
-- Il crée 1 table. Chaque compte voit seulement ses propres lignes.

create table if not exists public.records (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null,
  kind       text        not null,
  data       jsonb,
  updated_at timestamptz not null default now(),
  deleted    boolean     not null default false,
  primary key (user_id, id)
);

alter table public.records enable row level security;

drop policy if exists "records_owner" on public.records;
create policy "records_owner" on public.records
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Droits d'accès : seuls les comptes connectés lisent et écrivent. Les visiteurs anonymes n'ont aucun droit.
revoke all on public.records from anon, authenticated;
grant select, insert, update, delete on public.records to authenticated;
