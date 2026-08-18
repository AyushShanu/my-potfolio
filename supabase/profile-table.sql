-- Profile table for portfolio data
-- Run this in Supabase SQL Editor

create table if not exists profile (
  id text primary key,
  data jsonb not null,
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table profile enable row level security;

-- Allow public read access
create policy "Public read access" on profile
  for select using (true);

-- Allow authenticated users to update (or use service role for server-side)
create policy "Authenticated users can update" on profile
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Insert default profile (run after table creation)
-- This will be populated via the API on first PUT request
-- Or manually insert:
-- insert into profile (id, data) values ('main', '<JSON_DATA>') on conflict (id) do nothing;