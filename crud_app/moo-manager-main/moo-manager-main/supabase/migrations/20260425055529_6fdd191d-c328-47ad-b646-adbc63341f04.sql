-- Roles enum and table
create type public.app_role as enum ('admin', 'worker');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users view own roles" on public.user_roles
  for select to authenticated using (auth.uid() = user_id);

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "Users view own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy "Users update own profile" on public.profiles
  for update to authenticated using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles
  for insert to authenticated with check (auth.uid() = id);

-- Auto-create profile + default admin role on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  -- First user gets admin; subsequent self-signups also get admin (single-tenant farm app)
  insert into public.user_roles (user_id, role) values (new.id, 'admin');
  insert into public.settings (owner_id, milk_price) values (new.id, 50);
  return new;
end;
$$;

-- Cows
create table public.cows (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  breed text not null,
  age integer not null check (age >= 0 and age <= 50),
  health_status text not null default 'Healthy' check (health_status in ('Healthy','Sick','Under Treatment')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.cows enable row level security;

create policy "Owner views cows" on public.cows
  for select to authenticated using (auth.uid() = owner_id);
create policy "Public can view single cow (QR)" on public.cows
  for select to anon using (true);
create policy "Admin inserts cows" on public.cows
  for insert to authenticated with check (auth.uid() = owner_id and public.has_role(auth.uid(), 'admin'));
create policy "Admin updates cows" on public.cows
  for update to authenticated using (auth.uid() = owner_id and public.has_role(auth.uid(), 'admin'));
create policy "Admin deletes cows" on public.cows
  for delete to authenticated using (auth.uid() = owner_id and public.has_role(auth.uid(), 'admin'));

-- Milk records
create table public.milk_records (
  id uuid primary key default gen_random_uuid(),
  cow_id uuid references public.cows(id) on delete cascade not null,
  owner_id uuid references auth.users(id) on delete cascade not null,
  date date not null default current_date,
  liters numeric(6,2) not null check (liters >= 0 and liters <= 200),
  notes text,
  created_at timestamptz not null default now()
);
alter table public.milk_records enable row level security;

create policy "Owner views milk" on public.milk_records
  for select to authenticated using (auth.uid() = owner_id);
create policy "Public views milk (QR)" on public.milk_records
  for select to anon using (true);
create policy "Admin or worker inserts milk" on public.milk_records
  for insert to authenticated with check (
    auth.uid() = owner_id and (public.has_role(auth.uid(),'admin') or public.has_role(auth.uid(),'worker'))
  );
create policy "Admin updates milk" on public.milk_records
  for update to authenticated using (auth.uid() = owner_id and public.has_role(auth.uid(),'admin'));
create policy "Admin deletes milk" on public.milk_records
  for delete to authenticated using (auth.uid() = owner_id and public.has_role(auth.uid(),'admin'));

create index milk_records_cow_idx on public.milk_records(cow_id);
create index milk_records_date_idx on public.milk_records(date);
create index milk_records_owner_idx on public.milk_records(owner_id);

-- Settings
create table public.settings (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  milk_price numeric(10,2) not null default 50,
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;

create policy "Owner views settings" on public.settings
  for select to authenticated using (auth.uid() = owner_id);
create policy "Admin updates settings" on public.settings
  for update to authenticated using (auth.uid() = owner_id and public.has_role(auth.uid(),'admin'));
create policy "Admin inserts settings" on public.settings
  for insert to authenticated with check (auth.uid() = owner_id and public.has_role(auth.uid(),'admin'));

-- Triggers
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger cows_touch before update on public.cows
  for each row execute function public.touch_updated_at();