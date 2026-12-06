# 005 — Revisão da sprint

**Data:** 2026-12-06

## 1. Conferência contra a spec
| ID | Situação | Evidência |
| --- | --- | --- |
| AUTH-01 | feito | `socialProviders.google` e `accountLinking` em `lib/auth.ts` |
| AUTH-02 | feito | Botão "Continuar com Google" em `components/auth/auth-portal.tsx`; validado em `GET /entrar` |
| AUTH-03 | feito | `completeGoogleOnboardingAction` em `actions/auth.ts` + `components/auth/complete-profile-form.tsx` + `tests/unit/onboarding.test.ts` (3/3) |
| AUTH-04 | feito | `images.remotePatterns` restrito em `next.config.ts` (`images.unsplash.com`, `lh3.googleusercontent.com`, `utfs.io`) |

## 2. Esteira e ambiente
- Credenciais OAuth Web criadas no Google Cloud Console com callbacks para local, staging e produção.
- `tsc --noEmit`, ESLint, `vitest` e `pnpm build` verdes.

## 3. Pendências externas
- Garantir que `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` também estejam salvos nas variáveis de Production da Vercel (`sistema-de-agendamento-s1d8`).
