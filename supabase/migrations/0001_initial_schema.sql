-- ============================================================================
-- Danova Talent and Training PLC: initial schema (phase 1)
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
--
-- Security model
--   • Row Level Security is ON for every table.
--   • Website visitors (anon) can only:
--       – read PUBLISHED vacancies and cohorts,
--       – submit training enquiries and manpower requests (insert only, no read-back),
--       – verify ONE certificate by serial number through verify_certificate().
--   • Staff (users listed in public.staff) can manage everything.
-- ============================================================================

-- ---------- Shared types ----------------------------------------------------
create type public.industry as enum ('hospitality', 'caregiving', 'construction', 'corporate', 'domestic');
create type public.destination as enum ('ethiopia', 'uae', 'saudi', 'qatar', 'other');
create type public.programme as enum ('tvet', 'hospitality', 'languages', 'digital', 'leadership', 'predeparture');
create type public.publish_status as enum ('draft', 'published', 'closed');
create type public.lead_status as enum ('new', 'contacted', 'in_progress', 'closed');
create type public.certificate_status as enum ('valid', 'revoked');

-- keep updated_at current
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- Staff (who may manage data) -------------------------------------
-- Add a staff member: create the user under Authentication → Users, then
--   insert into public.staff (user_id, full_name, role) values ('<user uuid>', 'Name', 'admin');
create table public.staff (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  full_name  text not null,
  role       text not null default 'editor' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.staff where user_id = auth.uid());
$$;

-- ---------- Vacancies -------------------------------------------------------
create table public.vacancies (
  id           uuid primary key default gen_random_uuid(),
  title_en     text not null check (char_length(title_en) between 2 and 160),
  title_am     text not null check (char_length(title_am) between 2 and 160),
  title_ar     text,
  industry     public.industry not null,
  destination  public.destination not null,
  location_en  text not null,
  location_am  text not null,
  location_ar  text,
  contract_en  text not null,
  contract_am  text not null,
  contract_ar  text,
  description  text,
  apply_url    text,
  status       public.publish_status not null default 'draft',
  published_at timestamptz,
  closes_on    date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index vacancies_public_idx on public.vacancies (status, industry, destination);
create trigger vacancies_touch before update on public.vacancies
  for each row execute function public.touch_updated_at();

-- ---------- Training cohorts ------------------------------------------------
create table public.cohorts (
  id          uuid primary key default gen_random_uuid(),
  programme   public.programme not null,
  title_en    text not null,
  title_am    text not null,
  title_ar    text,
  starts_on   date not null,
  ends_on     date,
  seats       int check (seats is null or seats > 0),
  location    text,
  status      public.publish_status not null default 'draft',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_on is null or ends_on >= starts_on)
);
create index cohorts_public_idx on public.cohorts (status, programme, starts_on);
create trigger cohorts_touch before update on public.cohorts
  for each row execute function public.touch_updated_at();

-- ---------- Training enquiries ("Register interest") ------------------------
create table public.training_enquiries (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null check (char_length(full_name) between 2 and 120),
  phone      text not null check (phone ~ '^\+?[0-9]{9,15}$'),
  programme  public.programme not null,
  locale     text not null default 'en' check (locale in ('en', 'am', 'ar')),
  status     public.lead_status not null default 'new',
  notes      text,
  created_at timestamptz not null default now()
);
create index training_enquiries_status_idx on public.training_enquiries (status, created_at desc);

-- ---------- Manpower requests ("Hire Talent") -------------------------------
create table public.manpower_requests (
  id             uuid primary key default gen_random_uuid(),
  company_name   text not null check (char_length(company_name) between 2 and 160),
  contact_name   text not null check (char_length(contact_name) between 2 and 120),
  email          text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone          text check (phone is null or phone ~ '^\+?[0-9]{9,15}$'),
  country        text not null,
  role_title     text not null check (char_length(role_title) between 2 and 160),
  industry       public.industry,
  headcount      int not null check (headcount between 1 and 10000),
  certifications text,
  languages      text,
  start_by       date,
  notes          text check (notes is null or char_length(notes) <= 4000),
  locale         text not null default 'en' check (locale in ('en', 'am', 'ar')),
  status         public.lead_status not null default 'new',
  created_at     timestamptz not null default now(),
  check (email is not null or phone is not null)
);
create index manpower_requests_status_idx on public.manpower_requests (status, created_at desc);

-- ---------- Certificates (public verification) ------------------------------
create table public.certificates (
  serial      text primary key check (serial ~ '^[A-Z0-9-]{4,40}$'),
  holder_name text not null,
  programme   public.programme not null,
  issued_on   date not null,
  status      public.certificate_status not null default 'valid',
  created_at  timestamptz not null default now()
);

-- Look up exactly one certificate; never exposes the full register.
create or replace function public.verify_certificate(p_serial text)
returns table (serial text, holder_name text, programme public.programme, issued_on date, status public.certificate_status)
language sql stable security definer set search_path = public
as $$
  select c.serial, c.holder_name, c.programme, c.issued_on, c.status
  from public.certificates c
  where c.serial = upper(trim(p_serial));
$$;
revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- ---------- Row Level Security ----------------------------------------------
alter table public.staff              enable row level security;
alter table public.vacancies          enable row level security;
alter table public.cohorts            enable row level security;
alter table public.training_enquiries enable row level security;
alter table public.manpower_requests  enable row level security;
alter table public.certificates       enable row level security;

-- staff: a member can see their own row; admins manage rows in the dashboard
create policy "staff read own row" on public.staff
  for select to authenticated using (user_id = auth.uid());

-- vacancies & cohorts: public reads published rows; staff do everything
create policy "public reads published vacancies" on public.vacancies
  for select to anon, authenticated using (status = 'published');
create policy "staff manage vacancies" on public.vacancies
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "public reads published cohorts" on public.cohorts
  for select to anon, authenticated using (status = 'published');
create policy "staff manage cohorts" on public.cohorts
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- enquiries & requests: anyone may submit a NEW row; only staff can read or change them
create policy "public submits training enquiries" on public.training_enquiries
  for insert to anon, authenticated with check (status = 'new' and notes is null);
create policy "staff manage training enquiries" on public.training_enquiries
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "public submits manpower requests" on public.manpower_requests
  for insert to anon, authenticated with check (status = 'new');
create policy "staff manage manpower requests" on public.manpower_requests
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- certificates: no direct public access (use verify_certificate); staff manage
create policy "staff manage certificates" on public.certificates
  for all to authenticated using (public.is_staff()) with check (public.is_staff());
