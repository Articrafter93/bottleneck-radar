-- Bottleneck Radar — move to the shared Supabase pool (schema-pooling).
-- The original standalone project (0001, `public` schema) no longer exists.
-- The app now lives in its own schema inside the shared portfolio project and
-- pins it with DB_SCHEMA=proj_bottleneck_radar (see src/lib/db.ts).
-- After applying: add `proj_bottleneck_radar` to Settings → Data API →
-- Exposed schemas, otherwise PostgREST will not serve it.

create schema if not exists proj_bottleneck_radar;

create table if not exists proj_bottleneck_radar.runs (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  input_jsonb      jsonb not null,
  decision_jsonb   jsonb,
  pdf_storage_key  text,
  model_id         text,
  prompt_version   text,
  tokens_input     integer,
  tokens_output    integer,
  tokens_cache_read integer,
  cost_usd         numeric(10, 6),
  confidence       text,
  status           text not null default 'pending'
                   check (status in ('pending', 'processing', 'completed', 'failed')),
  error_message    text
);

comment on table proj_bottleneck_radar.runs is
  'Audit log for every Bottleneck Radar submission. Rows deleted after 90 days per privacy policy.';

create index if not exists runs_created_at_idx
  on proj_bottleneck_radar.runs (created_at desc);

-- Only the server (service role) touches the audit log; visitors never do.
alter table proj_bottleneck_radar.runs enable row level security;

drop policy if exists deny_public_runs_access on proj_bottleneck_radar.runs;
create policy deny_public_runs_access on proj_bottleneck_radar.runs
  as restrictive for all to anon, authenticated
  using (false) with check (false);

revoke all on schema proj_bottleneck_radar from anon, authenticated;
revoke all on all tables in schema proj_bottleneck_radar from anon, authenticated;
grant usage on schema proj_bottleneck_radar to service_role;
grant all on all tables in schema proj_bottleneck_radar to service_role;
alter default privileges for role postgres in schema proj_bottleneck_radar
  grant all on tables to service_role;

-- Private bucket for the generated PDFs, served only through signed URLs.
insert into storage.buckets (id, name, public)
values ('leverage-maps', 'leverage-maps', false)
on conflict (id) do nothing;
