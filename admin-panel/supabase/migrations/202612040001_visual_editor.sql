-- Visual editor: additive draft/publish records. Existing customer and payment tables are untouched.
create table if not exists public.admin_visual_edits (
  id uuid primary key default gen_random_uuid(),
  page text not null default '/',
  selector text not null,
  property text not null check (property in ('text','image')),
  value text not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists admin_visual_edits_page_status_idx on public.admin_visual_edits(page,status,created_at desc);
alter table public.admin_visual_edits enable row level security;
drop policy if exists "BPE admins manage visual edits" on public.admin_visual_edits;
drop policy if exists "Public can read published visual edits" on public.admin_visual_edits;
drop policy if exists "Public reads published visual edits" on public.admin_visual_edits;
drop policy if exists "BPE admins read all visual edits" on public.admin_visual_edits;
create policy "Public reads published visual edits" on public.admin_visual_edits
  for select to anon using (status = 'published');
create policy "BPE admins read all visual edits" on public.admin_visual_edits
  for select to authenticated using (public.is_bpe_admin());
create policy "BPE admins manage visual edits" on public.admin_visual_edits
  for all to authenticated using (public.is_bpe_admin()) with check (public.is_bpe_admin());
grant select on public.admin_visual_edits to anon, authenticated;
grant insert, update, delete on public.admin_visual_edits to authenticated;
