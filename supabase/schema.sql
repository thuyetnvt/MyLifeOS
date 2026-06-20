create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  headline text,
  bio text,
  avatar_url text,
  public_slug text unique,
  created_at timestamptz default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'todo',
  priority text not null default 'medium',
  deadline timestamptz,
  category text,
  created_at timestamptz default now(),
  completed_at timestamptz
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  amount numeric(12, 2) not null,
  category text not null,
  note text,
  transaction_date date not null default current_date,
  created_at timestamptz default now()
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  monthly_limit numeric(12, 2) not null,
  created_at timestamptz default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text default '#2563EB',
  target_frequency text default 'daily',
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

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.transactions enable row level security;
alter table public.budgets enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.notes enable row level security;
alter table public.documents enable row level security;
alter table public.projects enable row level security;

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
