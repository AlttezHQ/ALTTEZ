-- ============================================================
-- Migration 025: torneo_categorias composite key
-- Category ids are only unique inside one tournament (every
-- tournament starts with a category called 'general'), so the
-- identity of a category is (torneo_id, id), not id alone.
--
--   torneo_categorias   PRIMARY KEY (torneo_id, id)
--   torneo_partidos     FOREIGN KEY (torneo_id, categoria_id)
--                       REFERENCES torneo_categorias (torneo_id, id)
--                       ON DELETE SET NULL (categoria_id)
--
-- The column-list form of SET NULL (Postgres 15+) keeps torneo_id
-- intact when a category is deleted; a plain SET NULL would also
-- null torneo_id, which is NOT NULL on torneo_partidos.
--
-- Partidos that point at a default 'general' row their tournament lost (the
-- old global key let the next tournament overwrite it) get that row restored.
-- If the tournament already owns a category named General under the wizard's
-- normalization, the restored row is renamed 'General (restaurada)' (then
-- ' 2', ' 3', ...) instead of aborting; renames are listed in a NOTICE.
--
-- Safe to rerun: every step checks the current state first, and
-- the whole table rewrite runs inside one DO block (atomic).
--
-- DEPLOY ORDER: apply this migration BEFORE deploying the app version that
-- upserts categories with onConflict: 'torneo_id,id'. On the old schema that
-- upsert fails with 42P10 (no matching unique constraint) and the store
-- ignores the error. The migration ends with NOTIFY pgrst, 'reload schema' so
-- PostgREST picks up the new key and FK; no other migration here reloads the
-- cache, so refresh it manually if the NOTIFY is not received.
-- ============================================================

DO $$
DECLARE
  pk_name text;
  unresolved text;
  restored_count bigint;
  restored_keys text;
  renamed_count bigint;
  renamed_keys text;
  -- Characters the wizard's normalizeName removes: JavaScript \s (tab, LF,
  -- VT, FF, CR, space, U+00A0, U+1680, U+2000-U+200A, U+2028, U+2029,
  -- U+202F, U+205F, U+3000, U+FEFF) plus the hyphen. Defined once; every
  -- name comparison below goes through it.
  name_noise constant text :=
    '[\u0009-\u000d\u0020\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff-]';
BEGIN
  -- 1. torneo_id must identify the tournament. 022 declares it NOT NULL, but
  --    the table predates the migration history, so refuse to guess a
  --    tournament for rows that lack one.
  IF EXISTS (SELECT 1 FROM torneo_categorias WHERE torneo_id IS NULL) THEN
    RAISE EXCEPTION 'torneo_categorias has rows with NULL torneo_id; assign or delete them before running migration 025';
  END IF;
  ALTER TABLE torneo_categorias ALTER COLUMN torneo_id SET NOT NULL;

  -- 2. Drop the single-column FK from torneo_partidos (014/022 name).
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'torneo_partidos'::regclass
      AND conname = 'torneo_partidos_categoria_id_fkey'
  ) THEN
    ALTER TABLE torneo_partidos DROP CONSTRAINT torneo_partidos_categoria_id_fkey;
  END IF;

  -- 3. Replace the primary key (id) with (torneo_id, id).
  SELECT conname INTO pk_name
  FROM pg_constraint
  WHERE conrelid = 'torneo_categorias'::regclass AND contype = 'p';

  IF pk_name IS NULL
     OR pg_get_constraintdef((
          SELECT oid FROM pg_constraint
          WHERE conrelid = 'torneo_categorias'::regclass AND contype = 'p'
        )) <> 'PRIMARY KEY (torneo_id, id)'
  THEN
    IF pk_name IS NOT NULL THEN
      EXECUTE format('ALTER TABLE torneo_categorias DROP CONSTRAINT %I', pk_name);
    END IF;
    ALTER TABLE torneo_categorias ADD PRIMARY KEY (torneo_id, id);
  END IF;

  -- 4. Recreate the relation as a composite FK. While ids were global, a
  --    tournament's default 'general' row was overwritten by the next
  --    tournament's, so older partidos point at a row owned by another
  --    tournament. That tournament's own row and its rules are gone, and
  --    copying the other tournament's values would import wrong rules and
  --    name. Give it a fresh default category (column defaults) so the
  --    reference stays valid and the public view keeps resolving the
  --    category by id.
  --
  --    The restored row is named 'General'. If the tournament already owns a
  --    category whose name normalizes to the same thing (the wizard's
  --    normalizeName: trim, lowercase, drop whitespace and hyphens; name_noise
  --    lists exactly what JavaScript's \s and String.prototype.trim strip,
  --    because PostgreSQL's \s and btrim miss U+00A0, U+1680, U+2007, U+202F
  --    and U+FEFF), the
  --    restored row is renamed instead: 'General (restaurada)', then
  --    'General (restaurada) 2', '... 3', and so on, taking the first
  --    candidate whose normalized name is unused in that tournament. The
  --    choice depends only on the names the tournament already has, so it is
  --    deterministic, and each tournament gets at most one restored row, so
  --    restored rows never collide with each other. Every rename is reported
  --    with RAISE NOTICE.
  --
  --    Anything else that cannot be matched (a non-general category id the
  --    tournament does not own) aborts the migration with the keys, because
  --    it cannot be restored without a decision from a person.
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'torneo_partidos'::regclass
      AND conname = 'torneo_partidos_categoria_fkey'
  ) THEN
    SELECT string_agg(format('(%s, %s)', m.torneo_id, m.categoria_id), ', ' ORDER BY m.torneo_id, m.categoria_id)
    INTO unresolved
    FROM (
      SELECT DISTINCT p.torneo_id, p.categoria_id
      FROM torneo_partidos p
      WHERE p.categoria_id IS NOT NULL
        AND p.categoria_id <> 'general'
        AND NOT EXISTS (
          SELECT 1 FROM torneo_categorias c
          WHERE c.torneo_id = p.torneo_id AND c.id = p.categoria_id
        )
    ) m;
    IF unresolved IS NOT NULL THEN
      RAISE EXCEPTION 'migration 025: torneo_partidos reference categories their tournament does not own and that cannot be restored automatically (torneo_id, categoria_id): %', unresolved;
    END IF;

    WITH missing AS (
      SELECT DISTINCT p.torneo_id
      FROM torneo_partidos p
      WHERE p.categoria_id = 'general'
        AND NOT EXISTS (
          SELECT 1 FROM torneo_categorias c
          WHERE c.torneo_id = p.torneo_id AND c.id = p.categoria_id
        )
    ),
    -- n existing names block at most n of the n + 2 candidates (k = 0..n + 1),
    -- so a free one always exists.
    candidates AS (
      SELECT m.torneo_id, k.k,
             CASE k.k
               WHEN 0 THEN 'General'
               WHEN 1 THEN 'General (restaurada)'
               ELSE 'General (restaurada) ' || k.k
             END AS nombre
      FROM missing m
      CROSS JOIN LATERAL generate_series(
        0, (SELECT count(*) FROM torneo_categorias c WHERE c.torneo_id = m.torneo_id) + 1
      ) AS k(k)
    ),
    chosen AS (
      SELECT DISTINCT ON (cand.torneo_id) cand.torneo_id, cand.nombre
      FROM candidates cand
      WHERE NOT EXISTS (
        SELECT 1 FROM torneo_categorias c
        WHERE c.torneo_id = cand.torneo_id
          AND regexp_replace(lower(c.nombre), name_noise, '', 'g')
            = regexp_replace(lower(cand.nombre), name_noise, '', 'g')
      )
      ORDER BY cand.torneo_id, cand.k
    ),
    inserted AS (
      INSERT INTO torneo_categorias (torneo_id, id, nombre)
      SELECT torneo_id, 'general', nombre FROM chosen
      ON CONFLICT DO NOTHING
      RETURNING torneo_id, id, nombre
    )
    SELECT count(*),
           string_agg(format('(%s, %s)', torneo_id, id), ', ' ORDER BY torneo_id, id),
           count(*) FILTER (WHERE nombre <> 'General'),
           string_agg(format('(%s, %s, %s)', torneo_id, id, nombre), ', ' ORDER BY torneo_id, id)
             FILTER (WHERE nombre <> 'General')
    INTO restored_count, restored_keys, renamed_count, renamed_keys
    FROM inserted;
    IF restored_count > 0 THEN
      RAISE NOTICE 'migration 025: restored % default categories for partidos that pointed at another tournament''s row (torneo_id, id): %', restored_count, restored_keys;
    END IF;
    IF renamed_count > 0 THEN
      RAISE NOTICE 'migration 025: renamed % restored default categories because the tournament already had a category named General (torneo_id, id, new name): %', renamed_count, renamed_keys;
    END IF;

    ALTER TABLE torneo_partidos
      ADD CONSTRAINT torneo_partidos_categoria_fkey
      FOREIGN KEY (torneo_id, categoria_id)
      REFERENCES torneo_categorias (torneo_id, id)
      ON DELETE SET NULL (categoria_id);
  END IF;
END $$;

-- Serves the FK's referencing side (category delete / cascade lookups).
CREATE INDEX IF NOT EXISTS idx_torneo_partidos_categoria
  ON torneo_partidos (torneo_id, categoria_id);

-- 021 joined categories to partidos on c.id alone; with per-tournament ids
-- that would match the same-named category of every other tournament.
CREATE OR REPLACE VIEW vw_torneo_publico_partidos AS
SELECT
  t.slug,
  p.id AS id_partido,
  c.id AS categoria_id,
  c.nombre AS categoria_nombre,
  p.fase,
  p.ronda,
  p.grupo,
  local.nombre AS equipo_local_nombre,
  visita.nombre AS equipo_visita_nombre,
  COALESCE(s.nombre, p.lugar) AS cancha,
  p.fecha_hora AS hora_inicio,
  p.goles_local,
  p.goles_visita,
  p.estado AS estado_partido,
  p.orden
FROM torneos t
JOIN torneo_partidos p ON p.torneo_id = t.id
LEFT JOIN torneo_equipos local ON local.id = p.equipo_local_id
LEFT JOIN torneo_equipos visita ON visita.id = p.equipo_visita_id
LEFT JOIN torneo_categorias c
  ON c.torneo_id = t.id
  AND (c.id = p.categoria_id OR (p.categoria_id IS NULL AND c.nombre = p.grupo))
LEFT JOIN torneo_sedes s ON s.id = p.sede_id
WHERE t.publicado = true
  AND p.equipo_local_id IS NOT NULL
  AND p.equipo_visita_id IS NOT NULL;

GRANT SELECT ON vw_torneo_publico_partidos TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
