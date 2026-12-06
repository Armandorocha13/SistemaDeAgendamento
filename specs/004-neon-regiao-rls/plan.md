# 004 — Plano técnico

## Arquivos afetados
| Arquivo | Mudança |
| --- | --- |
| `lib/prisma.ts` | Ajuste de pool (`connectionTimeoutMillis`, `idleTimeoutMillis`) e retry controlado em `withRlsContext` para cold start do Neon |
| `prisma/migrations/4_indices_e_rls/` | Nova migration com ajustes de RLS e índices de consulta (após auditoria no staging) |
| `vercel.json` | Definir `"regions": ["gru1"]` para rodar funções serverless em São Paulo |
| `tests/integration/rls.test.ts` | Suite opcional executada contra staging para validar isolamento RLS entre papéis |
| `specs/004-neon-regiao-rls/restore-runbook.md` | Registro do teste prático de restauração no Neon staging |

## Decisões técnicas
- Pool do `pg` em ambiente serverless: manter `max` conservador e timeouts compatíveis com o tempo de wakeup do Neon (~2–5s), evitando estourar o timeout padrão de 5s do `$transaction` do Prisma durante cold start (`timeout: 15000`, `maxWait: 10000` em `prisma.$transaction`).
- Retry em `withRlsContext`: aplicar somente em erros de conexão/inicialização de transação antes do callback completar, no máximo 2 tentativas com pequeno intervalo.
- Verificar na Vercel se o plano atual permite `regions: ["gru1"]` via `vercel.json` ou configuração do projeto (`prj_aCCLfY3mUDITIkXpNaPsjbDIfDJ0`).

## Riscos e plano de volta
| Risco | Como reduzir | Como voltar atrás |
| --- | --- | --- |
| Retry repetir mutação não idempotente se falhar no commit | Só repetir quando o erro ocorrer ao abrir conexão/transação ou no `set_config` inicial | Remover wrapper de retry mantendo `maxWait`/`timeout` ampliados |
| Política RLS bloquear consulta legítima (ex.: Better Auth ou vitrine) | Testar cada fluxo com `anon`, `profissional`, `admin` e `sistema` no staging antes de ir para produção | Reverter migration de RLS em branch/SQL de rollback |
| Limitação de região no plano Vercel | Conferir suporte de `gru1` no projeto Vercel antes de fechar `INF-01` | Reverter `vercel.json` |

## Testes
| Requisito | Tipo de teste | Arquivo |
| --- | --- | --- |
| DB-01 | Unitário (mock de erro transitório em `$transaction`) | `tests/unit/prisma-retry.test.ts` |
| DB-02 | Integração contra Neon staging | `tests/integration/rls.test.ts` |
| DB-03 / DB-04 / INF-01 | Verificação manual guiada no staging | `specs/004-neon-regiao-rls/review.md` |
