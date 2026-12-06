# 006 — Plano técnico

## Arquivos afetados
| Arquivo | Mudança |
| --- | --- |
| `playwright.config.ts` | Configuração Playwright mobile + desktop (`390x844` e `1280x720`) |
| `tests/e2e/cliente-agendamento.spec.ts` | Jornada completa do visitante/cliente com link assinado |
| `tests/e2e/profissional-painel.spec.ts` | Jornada do profissional e verificação de acesso admin |
| `tests/load/vitrine-e-horarios.k6.js` | Script k6 exclusivo para staging |
| `app/api/health/route.ts` | Healthcheck leve validando conectividade com Postgres |

## Decisões técnicas
- Priorizar viewport mobile (`390x844`) na suíte E2E por ser o foco principal do Hora Certa.
- O endpoint `/api/health` executa `SELECT 1` com timeout curto e nunca expõe detalhes internos em caso de erro.

## Riscos e plano de volta
| Risco | Como reduzir | Como voltar atrás |
| --- | --- | --- |
| Teste de carga disparar rate limit `429` no staging | Ajustar script k6 para focar em leituras públicas (`GET /`, `GET /espaco/[id]`) e medir separadamente a ação de agendamento | Desativar/ajustar cenário de escrita no k6 |

## Testes
| Requisito | Tipo de teste | Arquivo |
| --- | --- | --- |
| E2E-01 / E2E-02 | Ponta a ponta (Playwright) | `tests/e2e/*.spec.ts` |
| PERF-01 | Carga (k6 no staging) | `tests/load/vitrine-e-horarios.k6.js` |
