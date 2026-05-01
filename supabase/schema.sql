-- 1. Create Enums
create type task_status as enum ('todo', 'in_progress', 'done');
create type task_priority as enum ('low', 'medium', 'high', 'urgent');

-- 2. Create Tables
create table profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text,
  avatar_url text,
  created_at timestamptz default now()
);

create table tasks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  title       text not null,
  description text,
  status      task_status    not null default 'todo',
  priority    task_priority  not null default 'medium',
  ai_score    int check (ai_score between 0 and 100),
  due_date    date,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create table tags (
  id      uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  name    text not null,
  color   text not null default '#6366f1',
  unique(user_id, name)
);

create table task_tags (
  task_id uuid references tasks(id) on delete cascade,
  tag_id  uuid references tags(id)  on delete cascade,
  primary key (task_id, tag_id)
);

-- 3. Enable Row Level Security (RLS)
alter table profiles enable row level security;
alter table tasks enable row level security;
alter table tags enable row level security;
alter table task_tags enable row level security;

-- 4. Create RLS Policies
-- Profiles
create policy "Users can view own profile."
  on profiles for select
  using ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Tasks
create policy "Users can CRUD own tasks."
  on tasks for all
  using ( auth.uid() = user_id );

-- Tags
create policy "Users can CRUD own tags."
  on tags for all
  using ( auth.uid() = user_id );

-- Task Tags (derived from Tasks ownership)
create policy "Users can CRUD own task tags."
  on task_tags for all
  using (
    exists (
      select 1 from tasks
      where tasks.id = task_tags.task_id
      and tasks.user_id = auth.uid()
    )
  );

-- 5. Trigger to automatically create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
