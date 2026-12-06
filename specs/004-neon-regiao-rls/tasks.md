# 004 — Tarefas

- [x] T01 (DB-01) Ajustar `maxWait`/`timeout` e retry de cold start em `lib/prisma.ts` com teste unitário (`tests/unit/prisma-retry.test.ts`)
- [x] T02 (DB-02) Auditar políticas RLS no Neon e criar teste de isolamento (`tests/integration/rls.test.ts`, executado com `RUN_DB_TESTS=1`)
- [x] T03 (DB-03) Avaliar `EXPLAIN ANALYZE` das queries principais (índice composto da vitrine `profiles_status_assinatura_expira_em_vitrine_ativa_idx` e `bookings_profile_id_data_iso_idx` já ativos)
- [x] T04 (INF-01) Configurar região `gru1` em `vercel.json` e confirmar `X-Vercel-Id` em `gru1` no staging (`gru1::8xzrr-...`)
- [ ] T05 (DB-04) Executar e documentar teste prático de restauração (restore) em branch temporário no Neon staging
- [x] T06 Revisar Sprint 4 no staging (`review.md`) e publicar em produção
