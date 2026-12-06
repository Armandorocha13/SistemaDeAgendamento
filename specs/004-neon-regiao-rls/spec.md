# 004 — Neon, RLS, índices e região São Paulo (`gru1`)

**Sprint:** 4 · **Status:** rascunho · **Data:** 2026-12-05

## Objetivo
Reduzir latência e falhas intermitentes de cold start no banco Neon, endurecer e testar o isolamento por linha (RLS) e alinhar a execução das funções da Vercel para a região de São Paulo (`gru1`).

## Histórias de usuário
- Como cliente ou profissional, quero que a primeira abertura do sistema após um tempo ocioso não falhe por timeout de transação.
- Como dona da plataforma, quero ter certeza de que os dados de um profissional ou cliente não vazam mesmo em consultas diretas ao banco, e que as backups/restaurações funcionem de verdade.

## Requisitos
| ID | Requisito | Prioridade |
| --- | --- | --- |
| DB-01 | Retry curto e seguro em `withRlsContext` (`lib/prisma.ts`) para erros transitórios de cold start no Neon (`P1001`, `Unable to start a transaction in the given time`, `57P01`) | Alta |
| DB-02 | Auditoria e ajuste de RLS em todas as tabelas sensíveis + testes de integração no staging garantindo isolamento entre perfis (`anon`, profissional A, profissional B, `sistema`, `admin`) | Alta |
| DB-03 | Índices e rotina de limpeza para consultas de vitrine, agenda diária e `limites_acesso` via migration versionada | Média |
| DB-04 | Teste prático de restauração (Point-in-Time / branch restore) no Neon staging documentado | Média |
| INF-01 | Mover execução das funções da Vercel de `iad1` para `gru1` (São Paulo) para reduzir latência até o Neon `sa-east-1` | Alta |

## Critérios de aceite
- **DB-01** — Dado um banco Neon suspenso (cold start), quando ocorre a primeira chamada em `withRlsContext`, então a operação realiza retry controlado (com backoff curto e somente antes de efeitos colaterais ou com idempotência) sem estourar erro para o usuário.
- **DB-02** — Dado um contexto RLS do profissional A, quando tenta ler ou alterar agendamentos, notas técnicas ou serviços do profissional B, então o Postgres bloqueia/retorna zero linhas.
- **DB-03** — Dado o `EXPLAIN ANALYZE` das consultas de vitrine e agenda do dia, então não há sequential scan desnecessário em tabelas com índice.
- **DB-04** — Dado o procedimento documentado de restore no Neon, quando executado em branch de teste no staging, então os dados restauram íntegros.
- **INF-01** — Dado um deploy no staging/produção, quando inspecionados os headers/logs de função da Vercel, então a região ativa é `gru1`.

## Fora de escopo
- Login social com Google (fica para a Sprint 5).
- Testes de carga k6 e E2E completos com Playwright (ficam para a Sprint 6).

## Decisões
- Toda alteração de índice ou política RLS deve virar migration em `prisma/migrations/`, validada primeiro no branch Neon `staging` (`br-twilight-rice-b6cfmzpb`) e aplicada na produção (`br-little-bird-b6d7eld7`) somente após aprovação explícita do SQL.
