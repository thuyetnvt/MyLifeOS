create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  headline text,
  bio text,
  avatar_url text,
  public_slug text unique,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, headline, public_slug)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    'MyLifeOS user',
    lower(regexp_replace(split_part(new.email, '@', 1), '[^a-zA-Z0-9]+', '-', 'g')) || '-' || left(new.id::text, 8)
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    headline = coalesce(public.profiles.headline, excluded.headline),
    public_slug = coalesce(public.profiles.public_slug, excluded.public_slug);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.handle_updated_at();

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  deadline timestamptz,
  category text,
  created_at timestamptz default now(),
  completed_at timestamptz
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  amount numeric(12, 2) not null check (amount > 0),
  category text not null,
  note text,
  transaction_date date not null default current_date,
  created_at timestamptz default now()
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  monthly_limit numeric(12, 2) not null check (monthly_limit >= 0),
  created_at timestamptz default now(),
  unique (user_id, category)
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text default '#2563EB',
  target_frequency text default 'daily' check (target_frequency in ('daily', 'weekly')),
  created_at timestamptz default now()
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  completed boolean not null default true,
  unique (habit_id, date)
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text,
  tags text[] default '{}',
  source_file_url text,
  created_at timestamptz default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  file_url text not null,
  extracted_text text,
  summary text,
  created_at timestamptz default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  tech_stack text[] default '{}',
  github_url text,
  demo_url text,
  cover_image text,
  public boolean not null default true,
  created_at timestamptz default now()
);

create index if not exists tasks_user_deadline_idx on public.tasks (user_id, deadline);
create index if not exists transactions_user_date_idx on public.transactions (user_id, transaction_date desc);
create index if not exists budgets_user_category_idx on public.budgets (user_id, category);
create index if not exists habits_user_created_idx on public.habits (user_id, created_at desc);
create index if not exists habit_logs_user_date_idx on public.habit_logs (user_id, date desc);
create index if not exists notes_user_created_idx on public.notes (user_id, created_at desc);
create index if not exists documents_user_created_idx on public.documents (user_id, created_at desc);
create index if not exists projects_user_created_idx on public.projects (user_id, created_at desc);
create index if not exists projects_public_idx on public.projects (public) where public = true;

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.notes enable row level security;
alter table public.documents enable row level security;
alter table public.projects enable row level security;

drop policy if exists "profiles own data" on public.profiles;
drop policy if exists "tasks own data" on public.tasks;
drop policy if exists "transactions own data" on public.transactions;
drop policy if exists "budgets own data" on public.budgets;
drop policy if exists "habits own data" on public.habits;
drop policy if exists "habit logs own data" on public.habit_logs;
drop policy if exists "notes own data" on public.notes;
drop policy if exists "documents own data" on public.documents;
drop policy if exists "projects own data" on public.projects;
drop policy if exists "public projects are readable" on public.projects;
drop policy if exists "public profiles are readable" on public.profiles;

create policy "profiles own data" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "tasks own data" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "transactions own data" on public.transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "budgets own data" on public.budgets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habits own data" on public.habits for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habit logs own data" on public.habit_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notes own data" on public.notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "documents own data" on public.documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "projects own data" on public.projects for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "public projects are readable" on public.projects for select using (public = true);
create policy "public profiles are readable" on public.profiles for select using (public_slug is not null);
