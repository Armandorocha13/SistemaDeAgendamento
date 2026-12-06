# 006 — Revisão da sprint

**Data:** 2026-12-06

## 1. Conferência contra a spec
| ID | Situação | Evidência |
| --- | --- | --- |
| E2E-01 | feito | `playwright.config.ts` + `tests/e2e/cliente-agendamento.spec.ts` (mobile e desktop passando) |
| E2E-02 | feito | `tests/e2e/profissional-painel.spec.ts` (redirecionamentos e cadastro passando; 2 cenários autenticados opcionais via `E2E_PRO_EMAIL`/`E2E_PRO_PASSWORD`) |
| PERF-01 | parcial (script pronto) | `tests/load/vitrine-e-horarios.k6.js` criado com trava para rodar apenas no staging (`horacertaapp-staging.vercel.app`) |
| OBS-01 | feito | `app/api/health/route.ts` + `tests/unit/health.test.ts` (2/2) retornando `200 OK` no ambiente local |

## 2. Esteira
- `vitest`: 7 arquivos, 38/38 testes · Playwright (`pnpm test:e2e`): 10/10 cenários ativos passaram · `pnpm build`: passou (`0`).

## 3. Pendências externas
- Executar `k6 run tests/load/vitrine-e-horarios.k6.js` contra o staging em máquina com `k6` instalado e cadastrar `/api/health` em um monitor de uptime externo.
