# 002 — Testes automatizados e esteira de CI/CD

**Sprint:** 2 · **Status:** aprovada · **Data:** 2026-12-05

## Objetivo
Cada mudança passa por checagens automáticas antes de chegar aos clientes, para que um erro não derrube agendamentos nem reabra uma falha de segurança.

## Histórias de usuário
- Como dona do sistema, quero que nada vá para produção se os testes ou o build falharem.
- Como dona do sistema, quero ser avisada quando uma dependência ganhar alerta de segurança.

## Requisitos
| ID | Requisito | Prioridade |
| --- | --- | --- |
| TST-01 | Vitest configurado (`pnpm test`) com alias `@/` | Alta |
| TST-02 | Testes unitários: horários livres, sinal (Pix), formatação, link secreto do cliente | Alta |
| TST-03 | Teste de que o link secreto rejeita id trocado, assinatura alterada e formato inválido | Alta |
| CI-01 | GitHub Actions: instalar, `prisma generate`, tsc, eslint, testes e build em todo push e pull request | Alta |
| CI-02 | Job de auditoria de dependências (`pnpm audit --prod`) semanal e em pull requests; só avisa, não bloqueia | Média |
| CD-01 | Deploy continua pela Vercel: `develop` vira staging, `main` vira produção. Proteger a `main` exigindo o CI verde | Alta |
| CD-02 | Migrations aplicadas no staging antes da produção (passo manual documentado em `deploy.md`) | Média |

## Critérios de aceite
- **TST-02** — `pnpm test` passa sem banco e sem internet.
- **CI-01** — Um pull request com erro de tipo mostra o CI vermelho.
- **CD-01** — Não é possível enviar para a `main` com CI vermelho (configuração no GitHub, feita pela dona).

## Fora de escopo
- Testes que usam o banco (IDOR, RLS) ficam para a Sprint 4 (banco).
- Testes de ponta a ponta no navegador e testes de carga: Sprint 6.

## Decisões
- Testes sem banco: rodam em qualquer lugar e são rápidos. O segredo de teste é falso e só existe no teste.
- Vitest em vez de Jest: já entende TypeScript e o alias `@/` com pouca configuração.
