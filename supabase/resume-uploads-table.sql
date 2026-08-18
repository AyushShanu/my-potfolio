-- Resume uploads table for AI extraction tracking
-- Run this in Supabase SQL Editor

create table if not exists resume_uploads (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  file_path text,
  extracted_data jsonb,
  diff jsonb,
  status text default 'pending', -- pending, reviewed, applied
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Enable RLS
alter table resume_uploads enable row level security;

-- Allow public read access (for admin UI)
create policy "Public read access" on resume_uploads
  for select using (true);

-- Allow inserts from server
create policy "Service role can insert" on resume_uploads
  for insert with check (true);

-- Allow updates from server
create policy "Service role can update" on resume_uploads
  for update using (true);

-- Index for faster queries
create index if not exists idx_resume_uploads_status 
  on resume_uploads(status);
create index if not exists idx_resume_uploads_created_at 
  on resume_uploads(created_at desc);