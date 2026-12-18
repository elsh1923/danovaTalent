-- ============================================================================
-- Danova: job applications + CV storage
-- Apply with:  npm run db:push
-- ============================================================================

create type public.application_status as enum (
  'submitted', 'reviewing', 'shortlisted', 'interview', 'offered', 'deployed', 'not_selected'
);

create table public.applications (
  id               uuid primary key default gen_random_uuid(),
  vacancy_id       uuid references public.vacancies (id) on delete set null,
  job_title        text not null check (char_length(job_title) between 2 and 160), -- snapshot, survives vacancy edits
  user_id          uuid references auth.users (id) on delete set null,           -- set when the candidate was signed in
  full_name        text not null check (char_length(full_name) between 2 and 120),
  email            text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone            text not null check (phone ~ '^\+?[0-9]{9,15}$'),
  current_location text check (current_location is null or char_length(current_location) <= 120),
  experience       text check (experience is null or experience in ('lt1', '1to2', '3to5', '6plus')),
  passport         text check (passport is null or passport in ('yes', 'in_progress', 'no')),
  languages        text check (languages is null or char_length(languages) <= 200),
  cover_note       text check (cover_note is null or char_length(cover_note) <= 2000),
  cv_path          text,
  locale           text not null default 'en' check (locale in ('en', 'am', 'ar')),
  status           public.application_status not null default 'submitted',
  staff_notes      text check (staff_notes is null or char_length(staff_notes) <= 4000),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (vacancy_id, phone)  -- one application per person per job
);

create index applications_vacancy_idx on public.applications (vacancy_id);
create index applications_user_idx on public.applications (user_id);
create index applications_status_idx on public.applications (status, created_at desc);

create trigger applications_touch before update on public.applications
  for each row execute function public.touch_updated_at();

alter table public.applications enable row level security;

-- Anyone may apply to a published vacancy; signed-in candidates can only file under their own id.
create policy "public can apply to published vacancies" on public.applications
  for insert to anon, authenticated
  with check (
    status = 'submitted'
    and staff_notes is null
    and cv_path is null
    and (user_id is null or user_id = auth.uid())
    and exists (select 1 from public.vacancies v where v.id = vacancy_id and v.status = 'published')
  );

-- Candidates see their own applications (to track status); staff see everything.
create policy "candidates read own applications" on public.applications
  for select to authenticated
  using (user_id = auth.uid() or public.is_staff());

create policy "staff manage applications" on public.applications
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "staff delete applications" on public.applications
  for delete to authenticated using (public.is_staff());

-- ─── CV storage ─────────────────────────────────────────────────────────────
-- Private bucket, 5 MB, PDF/Word only. Files live at applications/<application id>/<file>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cvs', 'cvs', false, 5242880, array[
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
])
on conflict (id) do nothing;

-- True only for an application created in the last 15 minutes that has no CV yet,
-- so an upload must belong to a real, fresh application (and can't replace one).
create or replace function public.application_awaiting_cv(p_id text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.applications a
    where a.id::text = p_id and a.cv_path is null and a.created_at > now() - interval '15 minutes'
  );
$$;

create policy "applicants upload a CV for a fresh application" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'cvs'
    and (storage.foldername(name))[1] = 'applications'
    and public.application_awaiting_cv((storage.foldername(name))[2])
  );

create policy "staff read CVs" on storage.objects
  for select to authenticated
  using (bucket_id = 'cvs' and public.is_staff());

-- Record the uploaded file on the application (callable once, right after applying).
create or replace function public.attach_application_cv(p_id uuid, p_path text)
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  if p_path is null or p_path not like 'applications/' || p_id::text || '/%' then
    return false;
  end if;
  update public.applications set cv_path = p_path
  where id = p_id and cv_path is null and created_at > now() - interval '15 minutes';
  return found;
end $$;

revoke all on function public.application_awaiting_cv(text) from public;
revoke all on function public.attach_application_cv(uuid, text) from public;
grant execute on function public.application_awaiting_cv(text) to anon, authenticated;
grant execute on function public.attach_application_cv(uuid, text) to anon, authenticated;
