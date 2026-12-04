-- Extend visual edits with background styling while preserving existing text/image rows.
alter table public.admin_visual_edits
  drop constraint if exists admin_visual_edits_property_check;
alter table public.admin_visual_edits
  add constraint admin_visual_edits_property_check
  check (property in ('text','image','background'));
