# 000 — Revisão da sprint

**Data:** 2026-12-04 · **Status:** concluída

## 1. Conferência contra a spec
| ID | Situação | Evidência |
| --- | --- | --- |
| FND-01 | feito | `specs/constitution.md`, `specs/_modelos/`, `specs/000-fundacao/` |
| FND-02 | feito* | BETTER_AUTH_SECRET novo publicado (23:52); senha do admin trocada por script em 04/12 00:06 (senha nova só no `.env`, sessões antigas encerradas). *Chave Stripe: o dono revoga em 04/12 — pendência levada para a Sprint 1 (SEC-08) |
| FND-03 | feito | Branch Neon `staging` isolada; horacertaapp-staging.vercel.app; 3 contas de teste (admin, profissional, profissional com equipe de 2) em `specs/contas-teste-staging.local.md` (fora do Git) |
| FND-04 | feito | `0_init` e `1_rls`; drift vazio; produção: "2 migrations found… Database schema is up to date!" |
| FND-05 | feito | 12 dependências removidas (−325 pacotes), `prisma/dev.db` removido, scripts em `scripts/windows/` |
| FND-06 | feito | Branch `develop` criada no GitHub a partir de `030df5d` |

## 2. Esteira (local)
- Tipos: OK · Lint: OK · Build: OK (após a remoção das dependências)

## 3. Teste de usabilidade (staging, 04/12/2026 00:0x)
| Passo | Resultado | Observação |
| --- | --- | --- |
| Cadastro de profissional (3 contas) | OK | Entra direto no painel com 7 dias grátis |
| Painel, aba Equipe, adicionar 2 membros | OK | Aviso "Profissional adicionado!" |
| Sair e entrar de novo | OK | |
| Agendamento ponta a ponta como cliente (serviço, sábado 5/12, 09:30, nome e WhatsApp) | OK | Tela "Horário Reservado!"; agendamento gravado no banco de staging |
| Isolamento | OK | Produção continua com 0 agendamentos; profissional da produção dá 404 no staging |
| Achado de UX | menor | O formulário de cadastro mostra "Senha (mín. 6 caracteres)": vira 8 na Sprint 1 (SEC-06) |

## 4. Verificação em produção
- Republicada às 23:52 com o segredo novo; página de profissional real abre; nenhum erro nos logs.

## 5. Pendências
- Contas de teste no staging e teste de usabilidade.
- Senha do admin e chave Stripe (dono).
- Pausar o projeto Vercel duplicado `agendamento-projeto` (aguarda aprovação).
