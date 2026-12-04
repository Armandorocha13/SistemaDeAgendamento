-- Hora Certa — Políticas RLS (Row-Level Security) para PostgreSQL (Neon)

CREATE OR REPLACE FUNCTION public.app_current_user_id()
RETURNS text
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT nullif(current_setting('app.user_id', true), '');
$$;

CREATE OR REPLACE FUNCTION public.app_current_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT COALESCE(nullif(current_setting('app.user_role', true), ''), 'anon');
$$;

CREATE OR REPLACE FUNCTION public.app_current_customer_whatsapp()
RETURNS text
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  SELECT nullif(current_setting('app.customer_whatsapp', true), '');
$$;

-- Habilitar e forçar RLS nas tabelas de domínio
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services FORCE ROW LEVEL SECURITY;

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings FORCE ROW LEVEL SECURITY;

ALTER TABLE public.blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_slots FORCE ROW LEVEL SECURITY;

ALTER TABLE public.customer_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_notes FORCE ROW LEVEL SECURITY;

ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings FORCE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS profiles_select_policy ON public.profiles;
CREATE POLICY profiles_select_policy ON public.profiles
  FOR SELECT
  USING (
    (status_assinatura IN ('teste', 'ativo') AND expira_em > NOW() AND vitrine_ativa = true AND role = 'profissional')
    OR user_id = public.app_current_user_id()
    OR public.app_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS profiles_insert_policy ON public.profiles;
CREATE POLICY profiles_insert_policy ON public.profiles
  FOR INSERT
  WITH CHECK (
    user_id = public.app_current_user_id()
    OR public.app_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS profiles_update_policy ON public.profiles;
CREATE POLICY profiles_update_policy ON public.profiles
  FOR UPDATE
  USING (
    user_id = public.app_current_user_id()
    OR public.app_current_user_role() = 'admin'
  )
  WITH CHECK (
    user_id = public.app_current_user_id()
    OR public.app_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS profiles_delete_policy ON public.profiles;
CREATE POLICY profiles_delete_policy ON public.profiles
  FOR DELETE
  USING (public.app_current_user_role() = 'admin');

-- SERVICES
DROP POLICY IF EXISTS services_select_policy ON public.services;
CREATE POLICY services_select_policy ON public.services
  FOR SELECT
  USING (
    (
      ativo = true
      AND exibir_vitrine = true
      AND EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = services.profile_id
          AND p.status_assinatura IN ('teste', 'ativo')
          AND p.expira_em > NOW()
          AND p.vitrine_ativa = true
      )
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = services.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS services_write_policy ON public.services;
CREATE POLICY services_write_policy ON public.services
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = services.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = services.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

-- BOOKINGS
DROP POLICY IF EXISTS bookings_select_policy ON public.bookings;
CREATE POLICY bookings_select_policy ON public.bookings
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = bookings.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
    OR (
      public.app_current_customer_whatsapp() IS NOT NULL
      AND bookings.cliente_whatsapp = public.app_current_customer_whatsapp()
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = bookings.profile_id
        AND p.status_assinatura IN ('teste', 'ativo')
        AND p.expira_em > NOW()
        AND p.vitrine_ativa = true
    )
  );

DROP POLICY IF EXISTS bookings_insert_policy ON public.bookings;
CREATE POLICY bookings_insert_policy ON public.bookings
  FOR INSERT
  WITH CHECK (
    (
      origem = 'plataforma'
      AND EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = bookings.profile_id
          AND p.status_assinatura IN ('teste', 'ativo')
          AND p.expira_em > NOW()
          AND p.vitrine_ativa = true
      )
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = bookings.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS bookings_update_policy ON public.bookings;
CREATE POLICY bookings_update_policy ON public.bookings
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = bookings.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR (
      public.app_current_customer_whatsapp() IS NOT NULL
      AND bookings.cliente_whatsapp = public.app_current_customer_whatsapp()
    )
    OR public.app_current_user_role() = 'admin'
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = bookings.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR (
      public.app_current_customer_whatsapp() IS NOT NULL
      AND bookings.cliente_whatsapp = public.app_current_customer_whatsapp()
    )
    OR public.app_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS bookings_delete_policy ON public.bookings;
CREATE POLICY bookings_delete_policy ON public.bookings
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = bookings.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

-- BLOCKED SLOTS
DROP POLICY IF EXISTS blocked_slots_select_policy ON public.blocked_slots;
CREATE POLICY blocked_slots_select_policy ON public.blocked_slots
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = blocked_slots.profile_id
        AND p.status_assinatura IN ('teste', 'ativo')
        AND p.expira_em > NOW()
        AND p.vitrine_ativa = true
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = blocked_slots.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS blocked_slots_write_policy ON public.blocked_slots;
CREATE POLICY blocked_slots_write_policy ON public.blocked_slots
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = blocked_slots.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = blocked_slots.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

-- CUSTOMER NOTES (Somente profissional dono ou admin)
DROP POLICY IF EXISTS customer_notes_policy ON public.customer_notes;
CREATE POLICY customer_notes_policy ON public.customer_notes
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = customer_notes.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = customer_notes.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

-- PLATFORM SETTINGS
DROP POLICY IF EXISTS platform_settings_select_policy ON public.platform_settings;
CREATE POLICY platform_settings_select_policy ON public.platform_settings
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS platform_settings_write_policy ON public.platform_settings;
CREATE POLICY platform_settings_write_policy ON public.platform_settings
  FOR ALL
  USING (public.app_current_user_role() = 'admin')
  WITH CHECK (public.app_current_user_role() = 'admin');
