# Constituição do Hora Certa

Regras fixas do projeto. Toda spec, plano e tarefa precisa respeitar este arquivo.
Uma regra só muda por uma spec própria, aprovada pelo dono do projeto.

## 1. Processo (Spec-Driven Development)

1. Nada é implementado sem `spec.md` aprovada em `specs/NNN-nome/`.
2. Cada spec tem requisitos numerados (ex.: `SEC-03`) e critérios de aceite no formato Dado / Quando / Então.
3. `plan.md` descreve arquivos afetados, decisões técnicas, riscos e plano de volta.
4. `tasks.md` lista tarefas pequenas, cada uma ligada a um requisito.
5. A sprint só fecha com `review.md`: conferência requisito a requisito, esteira verde,
   teste de usabilidade e verificação em produção.

## 2. Stack

- Next.js 16 (App Router), React 19, TypeScript estrito, pnpm.
- Prisma 7 com PostgreSQL (Supabase a partir da Sprint 4), RLS ativo nas tabelas sensíveis.
- Better Auth para autenticação (e-mail/senha e Google).
- shadcn/ui + Tailwind v4, cores apenas pelos tokens de `app/globals.css`.
- Ícones com `lucide-react`; imagens com `next/image`.

## 3. Regras de código

- SEMPRE verificar se existe componente shadcn antes de criar um do zero.
- NUNCA cores hard-coded do Tailwind; só tokens do tema.
- NUNCA chamar o Prisma em componentes; acesso a dados fica em `data/` (ou em `actions/`).
- Server Actions SEMPRE com `next-safe-action`; ações protegidas com `protectedActionClient`
  (ou derivados) e validação Zod de toda entrada.
- Toda ação protegida confere se o registro pertence a quem pediu.
- Medidas em rem; kebab-case em pastas e arquivos; sem comentários no código.
- Zero erros de ESLint e de TypeScript.

## 4. Segurança

- Nenhum segredo no código ou no Git. Segredos só em `.env` (local, ignorado) e nas variáveis da Vercel/GitHub.
- PROIBIDO `$queryRawUnsafe` e `$executeRawUnsafe`; SQL manual só no formato parametrizado do Prisma.
- Rotas e ações públicas listadas em `specs/001-seguranca/endpoints.md`, com limite de tentativas.
- Dados pessoais tratados conforme a LGPD e a página `/privacidade`.

## 5. Banco de dados

- Toda mudança de schema vira migration versionada em `prisma/migrations` (nada de `db push` em produção).
- Migrations rodam primeiro no staging, depois na produção.
- Mudança destrutiva (apagar coluna/tabela) exige backup conferido e aprovação explícita.

## 6. Qualidade

- Todo requisito tem pelo menos um teste automatizado (unitário, integração ou ponta a ponta).
- Cobertura mínima: 80% em `lib/` e `data/`, 60% no projeto.
- Pull request só entra com a esteira verde (lint, tipos, testes, build).

## 7. Ambientes e branches

| Branch | Ambiente | Banco |
| --- | --- | --- |
| `main` | produção — horacertaapp.vercel.app | produção |
| `develop` | homologação (staging) | staging, só dados fictícios |
| `spec/NNN-nome` | preview da Vercel | staging |

- Testes com login feitos pelo assistente usam só contas de teste no staging ou no ambiente local.
- Testes de carga rodam só no staging.
