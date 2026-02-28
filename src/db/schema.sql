-- Minimal schema for Website Factory MVP

create table if not exists users (
  id uuid primary key,
  email text unique not null,
  name text,
  created_at timestamptz default now()
);

create table if not exists requests (
  id uuid primary key,
  user_id uuid references users(id),
  status text not null default 'pending',
  intake_json jsonb not null,
  template_id text,
  created_at timestamptz default now()
);

create table if not exists sites (
  id uuid primary key,
  request_id uuid references requests(id),
  preview_url text,
  prod_url text,
  auto_publish boolean default false,
  require_approval boolean default true,
  created_at timestamptz default now()
);

create table if not exists revisions (
  id uuid primary key,
  request_id uuid references requests(id),
  changes_json jsonb,
  status text not null default 'pending',
  preview_url text,
  created_at timestamptz default now()
);
