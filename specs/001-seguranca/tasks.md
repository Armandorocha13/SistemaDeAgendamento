# 001 — Tarefas

- [x] T01 (SEC-01) Inventário em `endpoints.md`
- [x] T02 (SEC-05) Cabeçalhos de segurança em `next.config.ts`
- [x] T03 (SEC-06) Senha mínima 8 (Better Auth + formulários + Zod)
- [x] T04 (SEC-07) Regra de lint contra SQL inseguro
- [x] T05 (SEC-03) Link assinado (HMAC do id com BETTER_AUTH_SECRET) em `lib/booking-access.ts` — sem migration; vale também para agendamentos antigos
- [x] T06 (SEC-03) Tela de sucesso e lembrete no WhatsApp com o link secreto; "Meus horários" lista os links salvos no aparelho; busca por `?whatsapp=` removida
- [ ] T07 (SEC-04) Tabela e helper de limite de tentativas; aplicar em login, cadastro e agendamento
- [ ] T08 (SEC-02) RLS em membros_equipe, pagamentos_assinatura e inscricoes_push; testes de IDOR
- [ ] T09 (SEC-08) pnpm audit; dono revoga a chave Stripe
- [ ] T10 Revisão + usabilidade no staging

## Decisão registrada (T05)

Troquei a tabela de tokens por um link assinado: `/meus-horarios/<id>.<assinatura>`. A assinatura é um HMAC-SHA256 do id com o `BETTER_AUTH_SECRET` (rótulo próprio). Vantagens: nenhuma tabela nova, nenhum dado novo para proteger, links funcionam para agendamentos já existentes. Custo: trocar o `BETTER_AUTH_SECRET` invalida todos os links de cliente (aceitável; o cliente pede o link de novo ao profissional).
