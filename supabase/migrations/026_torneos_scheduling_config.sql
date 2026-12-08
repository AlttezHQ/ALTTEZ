-- ============================================================
-- Migration 026: torneos.scheduling_config
-- Persists the scheduling configuration chosen in the wizard
-- (available weekdays, per-day start/end hours, match duration,
-- margin, rest days and daily limits) so it survives a reload and
-- is shared across devices. The app stores it as jsonb:
--
--   { diasDisponibles, horaInicio, horaFin, duracionMin, margenMin,
--     descansoDias, maxPartidosDia, horariosPorDia: [{ dia, inicio, fin }] }
--
-- The column is nullable and existing rows stay NULL; NULL means the
-- scheduling engine uses its built-in defaults. No backfill.
--
-- Safe to rerun: ADD COLUMN IF NOT EXISTS is a no-op once applied.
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
