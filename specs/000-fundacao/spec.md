# 000 — Fundação e higiene

**Sprint:** 0 · **Status:** concluída · **Data:** 2026-12-03

## Objetivo
Deixar a base pronta para evoluir com segurança: processo SDD, segredos trocados, ambiente
de homologação, migrations versionadas e dependências enxutas.

## Histórias de usuário
- Como dono do projeto, quero testar mudanças num ambiente separado para não arriscar os clientes reais.
- Como dono do projeto, quero que toda mudança de banco fique registrada para poder repetir e desfazer.

## Requisitos
| ID | Requisito | Prioridade |
| --- | --- | --- |
| FND-01 | Estrutura SDD: `specs/constitution.md`, modelos em `specs/_modelos/` e esta spec | Alta |
| FND-02 | Segredos trocados: novo BETTER_AUTH_SECRET, nova senha do admin, chave antiga da Stripe revogada | Alta |
| FND-03 | Staging com banco próprio (branch `staging` no Neon, só estrutura) e contas de teste | Alta |
| FND-04 | Banco passa de `db push` para `prisma migrate`, com migration inicial igual ao banco atual | Alta |
| FND-05 | Dependências sem uso removidas e scripts `.bat` organizados em `scripts/windows/` | Média |
| FND-06 | Branches: `main` = produção, `develop` = staging, `spec/NNN-nome` por entrega | Média |

## Critérios de aceite
- **FND-01** — Dado o repositório, quando abro `specs/`, então encontro a constituição, os modelos e esta spec.
- **FND-02** — Dado o segredo antigo, quando alguém tenta usá-lo, então as sessões antigas não valem mais.
- **FND-03** — Dado o staging no ar, quando entro com a conta de teste, então vejo o painel com dados fictícios e nada da produção.
- **FND-04** — Dado `prisma migrate status` na produção, quando rodo, então ele responde que o banco está em dia.
- **FND-05** — Dado `package.json`, quando procuro stripe, googleapis, ai, better-sqlite3, shiki ou streamdown, então não encontro; e o build passa.
- **FND-06** — Dado o GitHub, quando listo as branches, então `develop` existe e acompanha `main`.

## Fora de escopo
- Esteira de CI/CD (Sprint 2) e migração dos dados de produção para o Supabase (Sprint 4).

## Decisões
- D1: banco continua no Neon; Prisma e Better Auth (inclui login Google) continuam. Supabase e Firebase descartados.
- D2: staging = branch `staging` do Neon + domínio horacertaapp-staging.vercel.app (branch `develop`).
- D3-A: link secreto por agendamento (Sprint 1). D4-A: k6 (Sprint 6).
