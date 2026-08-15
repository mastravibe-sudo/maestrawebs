-- CONTACTS
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_contacts_status on public.contacts(status);
create index if not exists idx_contacts_created_at on public.contacts(created_at desc);

-- CAREER APPLICATIONS
create table if not exists public.career_applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  position text,
  message text,
  resume_url text,
  status text not null default 'new' check (status in ('new', 'read', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_career_status on public.career_applications(status);
create index if not exists idx_career_created_at on public.career_applications(created_at desc);

-- NEWSLETTER SUBSCRIBERS
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  status text not null default 'new' check (status in ('new', 'read')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_newsletter_created_at on public.newsletter_subscribers(created_at desc);

-- updated_at triggers (reuses the function from the admins migration)
create trigger contacts_set_updated_at before update on public.contacts
  for each row execute function public.set_updated_at();
create trigger career_set_updated_at before update on public.career_applications
  for each row execute function public.set_updated_at();
create trigger newsletter_set_updated_at before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();

-- RLS
alter table public.contacts enable row level security;
alter table public.career_applications enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public (anon) visitors can INSERT only — this is how your public Contact/Careers/Newsletter forms will write data
create policy "Public can submit contact form" on public.contacts
  for insert to anon with check (true);
create policy "Public can submit career application" on public.career_applications
  for insert to anon with check (true);
create policy "Public can subscribe to newsletter" on public.newsletter_subscribers
  for insert to anon with check (true);

-- Only authenticated admins can read/update/delete
create policy "Admins can manage contacts" on public.contacts
  for all to authenticated
  using (exists (select 1 from public.admins where id = auth.uid()))
  with check (exists (select 1 from public.admins where id = auth.uid()));

create policy "Admins can manage career applications" on public.career_applications
  for all to authenticated
  using (exists (select 1 from public.admins where id = auth.uid()))
  with check (exists (select 1 from public.admins where id = auth.uid()));

create policy "Admins can manage newsletter subscribers" on public.newsletter_subscribers
  for all to authenticated
  using (exists (select 1 from public.admins where id = auth.uid()))
  with check (exists (select 1 from public.admins where id = auth.uid()));

-- Storage bucket for resumes (career applications)
insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

create policy "Public can upload resumes" on storage.objects
  for insert to anon
  with check (bucket_id = 'resumes');

create policy "Admins can read resumes" on storage.objects
  for select to authenticated
  using (bucket_id = 'resumes' and exists (select 1 from public.admins where id = auth.uid()));
  
  insert into public.admins (id, full_name, role)
values ('paste-the-user-uuid-here', 'Your Name', 'super_admin');