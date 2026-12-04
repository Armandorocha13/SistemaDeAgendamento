# 000 — Revisão da sprint (parcial)

**Data:** 2026-12-03

## 1. Conferência contra a spec
| ID | Situação | Evidência |
| --- | --- | --- |
| FND-01 | feito | `specs/constitution.md`, `specs/_modelos/`, `specs/000-fundacao/` |
| FND-02 | parcial | BETTER_AUTH_SECRET novo na Vercel e publicado (23:52); falta trocar senha do admin e decidir a chave Stripe |
| FND-03 | parcial | Branch Neon `staging` (schema-only, senha própria, diff vazio vs produção, migrations registradas); horacertaapp-staging.vercel.app no ar com banco isolado (profissional da produção = 404 no staging); falta criar contas de teste |
| FND-04 | feito | `0_init` e `1_rls`; drift vazio; produção: "2 migrations found… Database schema is up to date!" |
| FND-05 | feito | 12 dependências removidas (−325 pacotes), `prisma/dev.db` removido, scripts em `scripts/windows/` |
| FND-06 | feito | Branch `develop` criada no GitHub a partir de `030df5d` |

## 2. Esteira (local)
- Tipos: OK · Lint: OK · Build: OK (após a remoção das dependências)

## 3. Teste de usabilidade
- Pendente: depende do staging (FND-03).

## 4. Verificação em produção
- Pendente: publicação depois do `migrate resolve`.

## 5. Pendências
- Contas de teste no staging e teste de usabilidade.
- Senha do admin e chave Stripe (dono).
- Pausar o projeto Vercel duplicado `agendamento-projeto` (aguarda aprovação).
