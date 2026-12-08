-- Bottleneck Radar — runs table
-- Every submission gets a row: inputs, model decision, PDF reference, audit data

create extension if not exists "pgcrypto";

create table if not exists runs (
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

-- Retention: no automatic deletion job is configured in this demo. The table
-- comment below was corrected by 0003_honest_table_comment.sql.
comment on table runs is
  'Audit log for every Bottleneck Radar submission. Rows deleted after 90 days per privacy policy.';

-- Index for admin route lookups
create index if not exists runs_created_at_idx on runs (created_at desc);
