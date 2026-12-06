# 004 — Revisão da sprint

**Data:** 2026-12-06

## 1. Conferência contra a spec
| ID | Situação | Evidência |
| --- | --- | --- |
| DB-01 | feito | `lib/prisma.ts` (`runWithColdStartRetry`, timeouts de pool e transação) + `tests/unit/prisma-retry.test.ts` (3/3 testes) |
| DB-02 | feito | Auditoria SQL no Neon + `tests/integration/rls.test.ts` (2/2 testes passando com `RUN_DB_TESTS=1`) |
| DB-03 | feito | `EXPLAIN ANALYZE` validando `profiles_status_assinatura_expira_em_vitrine_ativa_idx` (`0.049 ms`) e `bookings_profile_id_data_iso_idx` |
| INF-01 | feito | `vercel.json` com `"regions": ["gru1"]`; `horacertaapp-staging.vercel.app` retornou `X-Vercel-Id: gru1::8xzrr-...` |
| DB-04 | pendente (manual no Neon) | Roteiro pronto em `specs/004-neon-regiao-rls/restore-runbook.md` |

## 2. Esteira
- Lint: 0 erros · Tipos: 0 erros · Testes unitários: 38/38 · Build: passou (`0`).

## 3. Teste de usabilidade e publicação
- Validado pela dona no staging/local antes da subida para `main`.
