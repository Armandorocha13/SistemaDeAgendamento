# 005 — Login com Google para Profissionais

**Sprint:** 5 · **Status:** aprovada · **Data:** 2026-12-05

## Objetivo
Permitir que profissionais entrem ou criem conta no Hora Certa em 1 clique usando sua conta Google, reduzindo atrito no cadastro e mantendo a criação automática do perfil com 7 dias de teste grátis.

## Histórias de usuário
- Como profissional, quero entrar com minha conta Google para não precisar decorar mais uma senha.
- Como profissional novo usando Google pela primeira vez, quero preencher só o nome do espaço, especialidade, WhatsApp e localização para começar meu teste grátis de 7 dias.

## Requisitos
| ID | Requisito | Prioridade |
| --- | --- | --- |
| AUTH-01 | Configurar `socialProviders.google` no Better Auth (`lib/auth.ts`) com `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` | Alta |
| AUTH-02 | Botão "Continuar com Google" na tela `/entrar` (`components/auth/auth-portal.tsx`) usando `authClient.signIn.social({ provider: "google" })` | Alta |
| AUTH-03 | Fluxo de onboarding rápido (`/entrar/completar-perfil` ou guarda em `/painel`) quando usuário autenticado via Google ainda não tem linha na tabela `profiles`, criando `Profile` com `status_assinatura = 'teste'` (+7 dias) e serviço inicial | Alta |
| AUTH-04 | Garantir vinculação segura por e-mail verificado no Google sem duplicar `Profile` e permitir avatares do Google (`lh3.googleusercontent.com`) no `next.config.ts` | Média |

## Critérios de aceite
- **AUTH-01** — Dado `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` configurados, quando clico em "Continuar com Google", então sou direcionado para o consentimento OAuth do Google e retorno autenticado.
- **AUTH-03** — Dado um usuário novo autenticado pelo Google sem registro em `profiles`, quando acessa `/painel`, então preenche os dados básicos do espaço e ganha 7 dias de teste grátis na hora.
- **AUTH-04** — Dado um profissional que já tinha conta com o mesmo e-mail verificado, quando entra com Google, então acessa o mesmo `Profile` existente sem duplicação.

## Fora de escopo
- Login obrigatório para clientes finais (clientes continuam sem conta, usando apenas o link assinado `/meus-horarios/[token]`).

## Decisões
- OAuth configurado exclusivamente para a área do profissional (`/entrar` -> `/painel`).
- Avatar do Google usado apenas como sugestão inicial caso o profissional ainda não tenha `foto_url`.

