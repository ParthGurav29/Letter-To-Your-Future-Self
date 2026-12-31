create table letters (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  body text not null check (char_length(body) <= 10000),
  deliver_on date not null,
  status text not null default 'unverified'
    check (status in ('unverified','pending','sent')),
  created_at timestamptz not null default now()
);
-- No public policies: only your server can read or write.
alter table letters enable row level security;
