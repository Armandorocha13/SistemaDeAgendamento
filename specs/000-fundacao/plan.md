# 000 — Plano técnico

## Arquivos afetados
| Arquivo | Mudança |
| --- | --- |
| `specs/**` | Constituição, modelos e spec 000 |
| `prisma/migrations/0_init/migration.sql` | Migration inicial gerada do schema atual |
| `prisma/migrations/1_rls/migration.sql` | Regras RLS de `prisma/rls.sql` versionadas |
| `package.json`, `pnpm-lock.yaml` | Remoção de dependências sem uso |
| `scripts/windows/*.bat` | Scripts de Windows agrupados; os antigos com `db push` aposentados |
| `.env.example` | Só as variáveis realmente usadas |
| `prisma/dev.db` | Removido (banco SQLite antigo, sem uso) |

## Decisões técnicas
- Baseline: `prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script` gera `0_init`;
  na produção as migrations são marcadas como aplicadas com `prisma migrate resolve --applied`, sem executar nada no banco.
- RLS vira migration própria para que um banco novo (staging/Supabase) receba as mesmas regras.
- Staging na Vercel = projeto separado ligado ao mesmo repositório, branch de produção `develop`.

## Riscos e plano de volta
| Risco | Como reduzir | Como voltar atrás |
| --- | --- | --- |
| Baseline diferente do banco real | Conferir com `prisma migrate diff --from-config-datasource` antes do `resolve` | Apagar a tabela `_prisma_migrations` (só controle, sem dados) |
| Remover dependência usada | Busca no código + build completo antes do commit | Reverter o commit |
| Troca do BETTER_AUTH_SECRET desloga todos | Fazer antes de haver clientes ativos | Nenhum: novo login resolve |

## Testes
| Requisito | Tipo de teste | Evidência |
| --- | --- | --- |
| FND-04 | `prisma migrate status` em produção e staging | log em `review.md` |
| FND-05 | tsc + eslint + next build | log em `review.md` |
| FND-03 | Usabilidade: agendamento ponta a ponta no staging | prints em `review.md` |
