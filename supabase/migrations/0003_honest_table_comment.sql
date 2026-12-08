-- Bottleneck Radar — correct the table comment.
-- 0001 and 0002 described a 90-day automatic deletion that was never
-- implemented. This migration only rewrites the comment so it states what the
-- table really does. No data, schema or permission changes.

comment on table proj_bottleneck_radar.runs is
  'Audit log for every Bottleneck Radar submission: input, decision, model, tokens, cost and status. Demo data; no automatic retention job is configured.';
