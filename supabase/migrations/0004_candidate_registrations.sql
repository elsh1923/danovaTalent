-- ============================================================================
-- Danova: general candidate registration + CV upload (talent pool)
-- Apply with:  npm run db:push
-- ============================================================================

create table public.candidate_registrations (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid references auth.users (id) on delete set null,
  full_name             text not null check (char_length(full_name) between 2 and 120),
  email                 text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone                 text not null unique check (phone ~ '^\+?[0-9]{9,15}$'),
  current_location      text check (current_location is null or char_length(current_location) <= 120),
  preferred_industry    public.industry,
  preferred_destination public.destination,
  desired_role          text check (desired_role is null or char_length(desired_role) <= 160),
  experience            text check (experience is null or experience in ('lt1', '1to2', '3to5', '6plus')),
  passport              text check (passport is null or passport in ('yes', 'in_progress', 'no')),
  languages             text check (languages is null or char_length(languages) <= 200),
  summary               text check (summary is null or char_length(summary) <= 2000),
  cv_path               text,
  locale                text not null default 'en' check (locale in ('en', 'am', 'ar')),
  status                public.lead_status not null default 'new',
  staff_notes           text check (staff_notes is null or char_length(staff_notes) <= 4000),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index candidate_registrations_status_idx on public.candidate_registrations (status, created_at desc);
create index candidate_registrations_user_idx on public.candidate_registrations (user_id);

create trigger candidate_registrations_touch before update on public.candidate_registrations
  for each row execute function public.touch_updated_at();

alter table public.candidate_registrations enable row level security;

create policy "public can register as candidate" on public.candidate_registrations
  for insert to anon, authenticated
  with check (
    status = 'new'
    and staff_notes is null
    and cv_path is null
    and (user_id is null or user_id = auth.uid())
  );

create policy "candidates read own registration" on public.candidate_registrations
  for select to authenticated
  using (user_id = auth.uid() or public.is_staff());

create policy "staff manage candidate registrations" on public.candidate_registrations
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "staff delete candidate registrations" on public.candidate_registrations
  for delete to authenticated using (public.is_staff());

-- True only for a registration created in the last 15 minutes that has no CV yet.
create or replace function public.candidate_awaiting_cv(p_id text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.candidate_registrations c
    where c.id::text = p_id and c.cv_path is null and c.created_at > now() - interval '15 minutes'
  );
$$;

create policy "candidates upload a CV for a fresh registration" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'cvs'
    and (storage.foldername(name))[1] = 'candidates'
    and public.candidate_awaiting_cv((storage.foldername(name))[2])
  );

create or replace function public.attach_candidate_cv(p_id uuid, p_path text)
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  if p_path is null or p_path not like 'candidates/' || p_id::text || '/%' then
    return false;
  end if;
  update public.candidate_registrations set cv_path = p_path
  where id = p_id and cv_path is null and created_at > now() - interval '15 minutes';
  return found;
end $$;

revoke all on function public.candidate_awaiting_cv(text) from public;
revoke all on function public.attach_candidate_cv(uuid, text) from public;
grant execute on function public.candidate_awaiting_cv(text) to anon, authenticated;
grant execute on function public.attach_candidate_cv(uuid, text) to anon, authenticated;
