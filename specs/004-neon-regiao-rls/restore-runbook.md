# Runbook de Restauração (Restore) no Neon — Staging

Objetivo: validar na prática que conseguimos recuperar o banco a partir de um ponto no tempo (Point-in-Time Recovery) sem afetar produção ou staging ativo.

## Passo a passo (Console Neon — projeto `super-bread-47085773`)
1. Acessar o projeto `super-bread-47085773` no painel da Neon.
2. Ir em **Branches → Create branch**.
3. Selecionar como origem o branch **staging** (`br-twilight-rice-b6cfmzpb`).
4. Escolher a opção **Time / Point-in-time** (ex.: 15 minutos atrás) e nomear o branch temporário como `teste-restore-sprint4`.
5. Copiar a connection string desse branch temporário e executar somente leitura para conferir integridade:
   - Contagem de `profiles`, `services`, `bookings` e `limites_acesso`.
   - Conferir `_prisma_migrations` (`0_init`, `1_rls`, `2_limites_acesso`, `3_rls_tabelas_novas`).
6. Apagar o branch temporário `teste-restore-sprint4` após validar.

## Critério de sucesso
- Branch restaurado responde em menos de 10s, com tabelas íntegras e políticas RLS ativas (`relrowsecurity = true`).
