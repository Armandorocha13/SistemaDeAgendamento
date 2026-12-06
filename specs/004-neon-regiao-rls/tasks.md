# 004 — Tarefas

- [ ] T01 (DB-01) Ajustar `maxWait`/`timeout` e retry de cold start em `lib/prisma.ts` com teste unitário
- [ ] T02 (DB-02) Auditar políticas RLS atuais no Neon staging (`bookings`, `profiles`, `limites_acesso`) e criar testes de isolamento
- [ ] T03 (DB-03) Avaliar `EXPLAIN ANALYZE` das queries principais e gerar migration de índices/ajustes
- [ ] T04 (INF-01) Configurar região `gru1` na Vercel (`vercel.json` / painel) e medir latência no staging
- [ ] T05 (DB-04) Executar e documentar teste de restauração (restore) em branch temporário no Neon
- [ ] T06 Revisar migration no staging, mostrar SQL para aprovação e publicar em produção
