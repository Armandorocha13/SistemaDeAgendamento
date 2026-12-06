# 001 — Inventário de portas (rotas e ações)

Levantado em 2026-12-04 a partir de `app/api` e `actions/`. Toda entrada passa por validação Zod.
SQL manual: só `lib/prisma.ts` (`$executeRaw` parametrizado). Nenhum `$queryRawUnsafe`/`$executeRawUnsafe`.

## Públicas (sem login)
| Porta | Arquivo | O que faz | Proteção hoje | Risco | Ação na Sprint 1 |
| --- | --- | --- | --- | --- | --- |
| `/api/auth/*` | app/api/auth/[...all]/route.ts | Login, cadastro, sessão (Better Auth) | Origem confiável = BETTER_AUTH_URL | Força bruta de senha | SEC-04, SEC-06 |
| `registerProfessionalAction` | actions/auth.ts | Cria conta de profissional | Zod | Cadastro em massa (spam) | SEC-04 |
| `getAvailableTimeSlotsAction` | actions/public-booking.ts | Horários livres | Zod + RLS anon | Raspagem / carga | SEC-04 |
| `createPublicBookingAction` | actions/public-booking.ts | Cria agendamento | Zod + RLS anon + checagem de disponibilidade | Spam de agendamentos | SEC-04 |
| `rescheduleCustomerBookingAction` | actions/public-booking.ts | Remarca | Exige id do agendamento + WhatsApp | **IDOR**: quem sabe o WhatsApp de alguém age em nome dela | SEC-03 |
| `cancelCustomerBookingAction` | actions/public-booking.ts | Cancela | Exige id + WhatsApp | **IDOR** idem | SEC-03 |
| Página `/meus-horarios?whatsapp=` | app/meus-horarios/page.tsx | Lista horários futuros do número | Só o número | **Vazamento**: lista agendamentos de qualquer número; WhatsApp fica na URL | SEC-03 |
| Página `/meus-horarios/remarcar/[id]` | app/meus-horarios/remarcar/[id]/page.tsx | Tela de remarcação | id + WhatsApp | IDOR idem | SEC-03 |

## Com login (profissional ativo, `activeProfessionalActionClient`)
| Ação | Arquivo | Dono conferido? |
| --- | --- | --- |
| createManualBookingAction, updateBookingStatusAction, toggleManualBlockAction, saveCustomerNoteAction | actions/professional-agenda.ts | Sim: `profileId` da sessão no filtro + RLS |
| upsertServiceAction, toggleServiceFlagAction, deleteServiceAction, updateProfileSettingsAction | actions/professional-settings.ts | Sim: `updateMany/deleteMany` com `profileId` + RLS |
| upsertTeamMemberAction, toggleTeamMemberAction, deleteTeamMemberAction | actions/team.ts | Sim: filtro por `profileId` (tabela sem RLS → reforçar em SEC-02) |

## Com login (qualquer profissional, `protectedActionClient`)
| Ação | Arquivo | Dono conferido? |
| --- | --- | --- |
| savePushSubscriptionAction, removePushSubscriptionAction, sendTestPushAction | actions/push-subscriptions.ts | Sim: sempre `ctx.profile.id` |

## Só admin (`adminActionClient`)
| Ação | Arquivo |
| --- | --- |
| manageSubscriptionAction, updatePlatformSettingsAction | actions/admin.ts |
