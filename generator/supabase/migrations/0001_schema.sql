-- Praxis schema: professions, clients, sites, versions

create table professions (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  base_prompt text not null,
  qa_questions jsonb not null default '[]',
  languages  text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table clients (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  profession_id uuid references professions(id),
  subdomain    text not null unique,
  email        text not null,
  status       text not null default 'active'
                 check (status in ('active', 'suspended', 'cancelled')),
  price        numeric(10, 2),
  token        uuid not null unique default gen_random_uuid(),
  languages    text[] not null default '{}',
  answers      jsonb not null default '{}',
  created_at   timestamptz not null default now()
);

create table sites (
  id          uuid primary key default gen_random_uuid(),
  client_id   uuid not null references clients(id) on delete cascade,
  html        text not null,
  published_at timestamptz not null default now(),
  unique (client_id)
);

create table versions (
  id             uuid primary key default gen_random_uuid(),
  client_id      uuid not null references clients(id) on delete cascade,
  html           text not null,
  changed_at     timestamptz not null default now(),
  change_summary text not null
);

-- Indexes for common lookups
create index on clients (subdomain);
create index on clients (token);
create index on clients (email);
create index on versions (client_id, changed_at desc);
