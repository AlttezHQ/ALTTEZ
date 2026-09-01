-- ============================================================
-- Migration 024: Auth Organizations & Memberships
-- Implementa autoridad server-side (AUTH-102) y onboarding
-- transaccional (AUTH-103) para cerrar brecha de login.
-- ============================================================

-- 1. Actualizar el trigger de profiles para no confiar en raw_user_meta_data.role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name)
  VALUES (
    NEW.id,
    -- Ya NO copiamos NEW.raw_user_meta_data->>'role'
    'viewer', -- Rol inicial seguro y sin privilegios
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$;

-- 2. Crear tabla de organizaciones (server-side authority)
CREATE TABLE IF NOT EXISTS public.organizations (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    city text,
    sport text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3. Crear tabla de membresías
CREATE TABLE IF NOT EXISTS public.organization_memberships (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role text NOT NULL CHECK (role IN ('owner', 'organizer', 'operator', 'viewer')),
    status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending')),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(organization_id, user_id)
);

-- 4. RLS para organizations
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own organizations"
    ON public.organizations FOR SELECT
    USING (
        id IN (
            SELECT organization_id FROM public.organization_memberships
            WHERE user_id = auth.uid() AND status = 'active'
        )
    );

CREATE POLICY "Owners and organizers can update their organizations"
    ON public.organizations FOR UPDATE
    USING (
        id IN (
            SELECT organization_id FROM public.organization_memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'organizer') AND status = 'active'
        )
    )
    WITH CHECK (
        id IN (
            SELECT organization_id FROM public.organization_memberships
            WHERE user_id = auth.uid() AND role IN ('owner', 'organizer') AND status = 'active'
        )
    );

-- 5. RLS para organization_memberships
ALTER TABLE public.organization_memberships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view memberships in their organizations"
    ON public.organization_memberships FOR SELECT
    USING (
        organization_id IN (
            SELECT organization_id FROM public.organization_memberships
            WHERE user_id = auth.uid() AND status = 'active'
        )
    );

-- 6. RPC Transaccional para Onboarding (AUTH-103)
-- Evita el envío múltiple desde el frontend, agrupando todo en una sola transacción.
CREATE OR REPLACE FUNCTION public.create_organization_with_membership(
    p_name text,
    p_city text,
    p_sport text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_user_id uuid;
    v_org_id uuid;
    v_membership_id uuid;
    v_result jsonb;
BEGIN
    v_user_id := auth.uid();
    
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Validar idempotencia básica (opcional): si ya es owner de alguna, no crear otra (depende del modelo de negocio, aquí asumimos que un usuario que hace onboarding no debe tener organizaciones previas)
    IF EXISTS (SELECT 1 FROM organization_memberships WHERE user_id = v_user_id AND role = 'owner') THEN
        RAISE EXCEPTION 'User already owns an organization';
    END IF;

    -- 1. Crear organización
    INSERT INTO organizations (name, city, sport)
    VALUES (p_name, p_city, p_sport)
    RETURNING id INTO v_org_id;

    -- 2. Crear membresía
    INSERT INTO organization_memberships (organization_id, user_id, role, status)
    VALUES (v_org_id, v_user_id, 'owner', 'active')
    RETURNING id INTO v_membership_id;

    -- 3. Opcional: Actualizar profile legacy
    UPDATE profiles
    SET role = 'admin' -- Mantenemos esto por compatibilidad legacy hasta limpiar "profiles" completamente
    WHERE id = v_user_id;

    v_result := jsonb_build_object(
        'organization_id', v_org_id,
        'membership_id', v_membership_id
    );

    RETURN v_result;
END;
$$;
