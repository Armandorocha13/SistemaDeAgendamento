# 004 — Revisão da sprint (parcial)

**Data:** 2026-12-05

## 1. Conferência contra a spec
| ID | Situação | Evidência |
| --- | --- | --- |
| DB-01 | feito | `lib/prisma.ts` (`runWithColdStartRetry`, timeouts de pool e transação) + `tests/unit/prisma-retry.test.ts` (3 testes passando) |
| DB-02 | feito | Auditoria SQL no Neon + `tests/integration/rls.test.ts` (2 testes reais passando com `RUN_DB_TESTS=1`) |
| DB-03 | feito | `EXPLAIN ANALYZE` validando `profiles_status_assinatura_expira_em_vitrine_ativa_idx` (`0.049 ms`) e `bookings_profile_id_data_iso_idx` |
| INF-01 | feito (staging) | `vercel.json` com `"regions": ["gru1"]`; `horacertaapp-staging.vercel.app` retornou `X-Vercel-Id: gru1::8xzrr-...` |
| DB-04 | pendente (manual no Neon) | Roteiro criado em `specs/004-neon-regiao-rls/restore-runbook.md` para execução no console Neon |

## 2. Esteira
- Lint: 0 erros · Tipos: 0 erros · Testes: 33 unitários + 2 integração RLS · Build: pendente revalidação final após skeletons.

## 3. Pendências para fechar a Sprint 4
- Executar o teste prático do `restore-runbook.md` no painel do Neon (`T05`).
- Validar fluxo autenticado no staging em `gru1` e então publicar na `main` (`T06`).
