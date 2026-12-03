create table if not exists public.academy_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 progress jsonb not null check (jsonb_typeof(progress) = 'object'),
 updated_at timestamptz not null default now()
);
alter table public.academy_progress enable row level security;
revoke all on public.academy_progress from anon, authenticated;
grant select, insert, update on public.academy_progress to authenticated;
create policy "Read own progress" on public.academy_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "Insert own progress" on public.academy_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Update own progress" on public.academy_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
