-- RLS nas tabelas criadas depois da versão inicial.

-- MEMBROS DA EQUIPE: leitura pública só de espaços ativos na vitrine.
ALTER TABLE public.membros_equipe ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membros_equipe FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS membros_equipe_select_policy ON public.membros_equipe;
CREATE POLICY membros_equipe_select_policy ON public.membros_equipe
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = membros_equipe.profile_id
        AND p.status_assinatura IN ('teste', 'ativo')
        AND p.expira_em > NOW()
        AND p.vitrine_ativa = true
    )
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = membros_equipe.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS membros_equipe_write_policy ON public.membros_equipe;
CREATE POLICY membros_equipe_write_policy ON public.membros_equipe
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = membros_equipe.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = membros_equipe.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

-- PAGAMENTOS DA ASSINATURA: o dono só lê; só o admin registra.
ALTER TABLE public.pagamentos_assinatura ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos_assinatura FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pagamentos_assinatura_select_policy ON public.pagamentos_assinatura;
CREATE POLICY pagamentos_assinatura_select_policy ON public.pagamentos_assinatura
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = pagamentos_assinatura.profile_id AND p.user_id = public.app_current_user_id()
    )
    OR public.app_current_user_role() = 'admin'
  );

DROP POLICY IF EXISTS pagamentos_assinatura_write_policy ON public.pagamentos_assinatura;
CREATE POLICY pagamentos_assinatura_write_policy ON public.pagamentos_assinatura
  FOR ALL
  USING (public.app_current_user_role() = 'admin')
  WITH CHECK (public.app_current_user_role() = 'admin');

-- INSCRIÇÕES DE PUSH: só o servidor (papel 'sistema') e o admin.
ALTER TABLE public.inscricoes_push ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inscricoes_push FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS inscricoes_push_policy ON public.inscricoes_push;
CREATE POLICY inscricoes_push_policy ON public.inscricoes_push
  FOR ALL
  USING (public.app_current_user_role() IN ('sistema', 'admin'))
  WITH CHECK (public.app_current_user_role() IN ('sistema', 'admin'));
