# 005 — Plano técnico

## Arquivos afetados
| Arquivo | Mudança |
| --- | --- |
| `lib/auth.ts` | Adicionar `socialProviders: { google: { clientId, clientSecret } }` quando variáveis existirem e `account.accountLinking` seguro |
| `components/auth/auth-portal.tsx` | Botão "Continuar com Google" com estado de carregamento |
| `actions/auth.ts` | Nova action protegida (`completeGoogleOnboardingAction`) validando Zod e criando `Profile` + serviço inicial para sessão já autenticada sem perfil |
| `components/auth/complete-profile-form.tsx` | Formulário enxuto de boas-vindas para completar dados do espaço após primeiro login Google |
| `app/painel/page.tsx` | Quando `user` existe mas `profile` ainda é `null`, exibir o formulário de completar cadastro em vez de redirecionar em loop para `/entrar` |
| `next.config.ts` | Incluir `lh3.googleusercontent.com` na lista restrita de `images.remotePatterns` |
| `.env.example` | Documentar `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` |

## Decisões técnicas
- Se `user` estiver autenticado via OAuth e ainda não tiver `Profile`, `/entrar` redireciona para `/painel`, e `/painel` renderiza o onboarding de 1 etapa (evita loop entre `/entrar` e `/painel`).
- A criação do `Profile` via `completeGoogleOnboardingAction` aplica o mesmo rate limit e política RLS do cadastro por e-mail.

## Riscos e plano de volta
| Risco | Como reduzir | Como voltar atrás |
| --- | --- | --- |
| Loop de redirecionamento entre `/entrar` e `/painel` quando falta `Profile` | Tratar `user && !profile` explicitamente em `/painel` e `/entrar` | Remover bloco de onboarding |
| Variáveis Google ausentes no CI / preview | Condicionar `socialProviders.google` à presença das chaves ou fallback seguro no build | Desabilitar botão Google quando não configurado |

## Testes
| Requisito | Tipo de teste | Arquivo |
| --- | --- | --- |
| AUTH-03 | Unitário (validação Zod e criação de perfil sem duplicar) | `tests/unit/onboarding.test.ts` |
| AUTH-01 / AUTH-02 | E2E manual no staging com conta Google de teste | `specs/005-login-google/review.md` |
