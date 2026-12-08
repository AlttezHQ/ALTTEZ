-- ============================================================
-- Migration 026: torneos.scheduling_config (jsonb, nullable)
-- NULL means the scheduling engine uses its built-in defaults.
--
-- DEPLOY ORDER: apply this migration BEFORE deploying the app version that
-- writes scheduling_config. That version upserts torneos with the new column
-- in every save (create, edit, publish); on the old schema PostgREST rejects
-- the whole upsert with PGRST204 (column not found in the schema cache), so
-- the tournament row is not saved at all. The migration ends with
-- NOTIFY pgrst, 'reload schema' so PostgREST picks up the column.
-- ============================================================

ALTER TABLE torneos
  ADD COLUMN IF NOT EXISTS scheduling_config jsonb;

NOTIFY pgrst, 'reload schema';
