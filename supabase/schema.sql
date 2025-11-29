-- Create tasks table
create table tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  content text not null,
  status text default 'pending', -- pending, evaluated
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create evaluations table
create table evaluations (
  id uuid default gen_random_uuid() primary key,
  task_id uuid references tasks not null,
  score integer,
  strengths text[],
  improvements text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create payments table
create table payments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  amount integer not null,
  status text default 'succeeded',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table tasks enable row level security;
alter table evaluations enable row level security;
alter table payments enable row level security;

-- Create policies
create policy "Users can view their own tasks" on tasks
  for select using (auth.uid() = user_id);

create policy "Users can insert their own tasks" on tasks
  for insert with check (auth.uid() = user_id);

create policy "Users can view their own evaluations" on evaluations
  for select using (
    exists (
      select 1 from tasks
      where tasks.id = evaluations.task_id
      and tasks.user_id = auth.uid()
    )
  );

create policy "Users can view their own payments" on payments
  for select using (auth.uid() = user_id);
