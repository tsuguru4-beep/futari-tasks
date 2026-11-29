-- 日々のメモ（003_pairs.sql を実行済みのプロジェクト向け、1回だけ実行）
-- ペアの2人で共有する。author は書いた人（husband / wife）

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author text not null check (author in ('husband', 'wife')),
  date date not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notes_owner_date_idx on public.notes (owner_id, date desc);

alter table public.notes enable row level security;

drop policy if exists "own pair" on public.notes;
create policy "own pair" on public.notes
  for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

alter publication supabase_realtime add table public.notes;
