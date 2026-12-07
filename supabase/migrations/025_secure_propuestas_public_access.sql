-- ============================================================
-- Migration 025: Cerrar acceso anon abierto en propuestas
-- Motivo: la 017 dio a anon SELECT con USING (true) (cualquiera podia
--         listar todas las propuestas, el UUID no era secreto) y UPDATE
--         sin restriccion de columnas (cualquiera podia reescribir
--         titulo, participacion o terminos de una propuesta abierta).
--         Se reemplaza por dos RPC SECURITY DEFINER que exigen el UUID
--         y solo escriben los campos de respuesta. Mismo patron que 010.
-- ============================================================

-- 1. Eliminar policies abiertas y el acceso directo de anon a la tabla
DROP POLICY IF EXISTS propuestas_select_public ON public.propuestas;
DROP POLICY IF EXISTS propuestas_update_public ON public.propuestas;
REVOKE ALL ON public.propuestas FROM anon;

-- 2. Lectura publica: una propuesta por UUID exacto
CREATE OR REPLACE FUNCTION public.get_public_proposal(p_id uuid)
RETURNS SETOF public.propuestas
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT * FROM public.propuestas WHERE id = p_id;
$$;

-- 3. Respuesta publica: firmar o contraproponer, solo mientras este abierta
CREATE OR REPLACE FUNCTION public.respond_to_proposal(
  p_id           uuid,
  p_status       text,
  p_signed_name  text DEFAULT NULL,
  p_counter_text text DEFAULT NULL
)
RETURNS public.propuestas
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_row public.propuestas;
BEGIN
  IF p_status = 'aceptada' THEN
    -- signed_name guarda el payload JSON de la firma (nombre, email, cc, imagen PNG)
    IF p_signed_name IS NULL
       OR length(btrim(p_signed_name)) < 3
       OR length(p_signed_name) > 500000 THEN
      RAISE EXCEPTION 'invalid_signature';
    END IF;

    UPDATE public.propuestas
       SET status = 'aceptada',
           signed_name = p_signed_name,
           signed_at = now()
     WHERE id = p_id
       AND status IN ('creada', 'enviada')
    RETURNING * INTO v_row;

  ELSIF p_status = 'contrapropuesta' THEN
    IF p_counter_text IS NULL
       OR length(btrim(p_counter_text)) < 10
       OR length(p_counter_text) > 5000 THEN
      RAISE EXCEPTION 'invalid_counter_text';
    END IF;

    UPDATE public.propuestas
       SET status = 'contrapropuesta',
           contrapropuesta_text = btrim(p_counter_text)
     WHERE id = p_id
       AND status IN ('creada', 'enviada')
    RETURNING * INTO v_row;

  ELSE
    RAISE EXCEPTION 'invalid_status';
  END IF;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'proposal_not_open';
  END IF;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.get_public_proposal(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.respond_to_proposal(uuid, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_proposal(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.respond_to_proposal(uuid, text, text, text) TO anon, authenticated;
