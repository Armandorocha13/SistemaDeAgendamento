# 000 — Revisão da sprint (parcial)

**Data:** 2026-12-03

## 1. Conferência contra a spec
| ID | Situação | Evidência |
| --- | --- | --- |
| FND-01 | feito | `specs/constitution.md`, `specs/_modelos/`, `specs/000-fundacao/` |
| FND-02 | parcial | Novo BETTER_AUTH_SECRET gerado no `.env` local; falta colar na Vercel, trocar senha do admin e revogar chave Stripe |
| FND-03 | não feito | Aguarda conta e projeto Supabase de staging (dono) |
| FND-04 | parcial | `0_init` e `1_rls` criadas; drift produção x schema = vazio ("This is an empty migration"); falta `migrate resolve` na produção |
| FND-05 | feito | 12 dependências removidas (−325 pacotes), `prisma/dev.db` removido, scripts em `scripts/windows/` |
| FND-06 | parcial | Commit pronto; falta enviar e criar `develop` no GitHub |

## 2. Esteira (local)
- Tipos: OK · Lint: OK · Build: OK (após a remoção das dependências)

## 3. Teste de usabilidade
- Pendente: depende do staging (FND-03).

## 4. Verificação em produção
- Pendente: publicação depois do `migrate resolve`.

## 5. Pendências
- Computador bloqueado durante a sessão: `migrate resolve` e envio ao GitHub aguardam desbloqueio.
