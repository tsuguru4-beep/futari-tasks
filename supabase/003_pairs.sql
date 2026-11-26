-- 複数の夫婦（ペア）で使えるようにする（setup.sql・002 を実行済みのプロジェクト向け、1回だけ実行）
-- ペア＝Supabase のユーザー1人。データには持ち主のペア（owner_id）を付け、自分のペアの分だけ読み書きできるようにする

-- 1. 今の共有アカウントをペアID「numabe」に変える（ログイン用メール＝ペアID@example.com）
update auth.users set email = 'numabe@example.com' where email = 'futari@example.com';
update auth.identities
  set identity_data = identity_data || '{"email": "numabe@example.com"}'::jsonb
  where provider = 'email' and identity_data->>'email' = 'futari@example.com';

-- 2. 持ち主の列を追加し、今あるデータはすべて numabe のものにする
alter table public.projects add column if not exists owner_id uuid references auth.users(id) on delete cascade default auth.uid();
alter table public.tasks    add column if not exists owner_id uuid references auth.users(id) on delete cascade default auth.uid();

update public.projects set owner_id = (select id from auth.users where email = 'numabe@example.com') where owner_id is null;
update public.tasks    set owner_id = (select id from auth.users where email = 'numabe@example.com') where owner_id is null;

alter table public.projects alter column owner_id set not null;
alter table public.tasks    alter column owner_id set not null;

create index if not exists projects_owner_id_idx on public.projects (owner_id);
create index if not exists tasks_owner_id_idx on public.tasks (owner_id);

-- 3. 「ログインしていれば誰でも」から「自分のペアの分だけ」に変える
drop policy if exists "signed in users" on public.projects;
drop policy if exists "own pair" on public.projects;
create policy "own pair" on public.projects
  for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "signed in users" on public.tasks;
drop policy if exists "own pair" on public.tasks;
create policy "own pair" on public.tasks
  for all to authenticated
  using (owner_id = auth.uid())
  -- 他のペアのプロジェクトにタスクを入れられないようにする
  with check (owner_id = auth.uid() and exists (
    select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid()
  ));

-- 確認用：numabe のデータ件数（0 なら手順1のメール変更がうまくいっていない）
select
  (select count(*) from public.projects where owner_id = (select id from auth.users where email = 'numabe@example.com')) as projects,
  (select count(*) from public.tasks    where owner_id = (select id from auth.users where email = 'numabe@example.com')) as tasks;
