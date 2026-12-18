-- ============================================================================
-- Danova: staff workflow (requests → vacancies)
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Safe to run after 0001_initial_schema.sql.
-- ============================================================================

-- Internal notes on an employer request (never shown publicly)
alter table public.manpower_requests
  add column if not exists staff_notes text check (staff_notes is null or char_length(staff_notes) <= 4000),
  add column if not exists updated_at timestamptz not null default now();

drop trigger if exists manpower_requests_touch on public.manpower_requests;
create trigger manpower_requests_touch before update on public.manpower_requests
  for each row execute function public.touch_updated_at();

-- Link a vacancy back to the employer request it came from
alter table public.vacancies
  add column if not exists source_request_id uuid references public.manpower_requests (id) on delete set null;
create index if not exists vacancies_source_request_idx on public.vacancies (source_request_id);

-- Stamp published_at the first time a vacancy is published
create or replace function public.stamp_published_at()
returns trigger language plpgsql as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end $$;

drop trigger if exists vacancies_stamp_published on public.vacancies;
create trigger vacancies_stamp_published before insert or update on public.vacancies
  for each row execute function public.stamp_published_at();

-- Staff can see the staff list (names on records); still no public access
drop policy if exists "staff read staff list" on public.staff;
create policy "staff read staff list" on public.staff
  for select to authenticated using (public.is_staff());
