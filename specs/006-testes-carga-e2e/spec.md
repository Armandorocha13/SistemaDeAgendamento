# 006 — Testes E2E (Playwright), carga (k6) e monitoramento

**Sprint:** 6 · **Status:** rascunho · **Data:** 2026-12-05

## Objetivo
Garantir confiabilidade ponta a ponta dos fluxos principais no navegador, medir capacidade sob carga no ambiente de staging e ativar monitoramento contínuo de erros e disponibilidade em produção.

## Histórias de usuário
- Como dona do sistema, quero que testes automatizados no navegador garantam que o cliente consegue agendar, remarcar e cancelar sem quebrar a tela.
- Como dona do sistema, quero saber antes dos clientes se a plataforma aguentar picos de acesso e ser avisada se alguma rota cair.

## Requisitos
| ID | Requisito | Prioridade |
| --- | --- | --- |
| E2E-01 | Suíte Playwright cobrindo vitrine, busca/filtros, fluxo de agendamento, `/meus-horarios/[token]`, remarcar e cancelar | Alta |
| E2E-02 | Suíte Playwright cobrindo cadastro/login do profissional, painel (agenda, serviços, bloqueio manual) e painel Admin | Alta |
| PERF-01 | Scripts k6 rodando exclusivamente contra staging (`horacertaapp-staging.vercel.app`) simulando vitrine + consulta de horários (`p95 < 800ms`, erro `< 1%`) | Média |
| OBS-01 | Monitoramento de uptime (`/api/health` ou home), logs estruturados e rastreamento de erros em produção | Média |

## Critérios de aceite
- **E2E-01** — Dado o servidor rodando no staging/local, quando executo a suíte Playwright do cliente, então todos os passos completam sem erros de console ou falhas de CSP.
- **PERF-01** — Dado o teste k6 no staging com 30 VUs por 2 minutos, então o percentil `p95` fica abaixo de `800ms` e sem erro `5xx`.
- **OBS-01** — Dado um endpoint `/api/health`, quando o banco responde, então retorna `200 OK` com status saudável sem vazar dados sensíveis.

## Fora de escopo
- Testes de carga contra o ambiente de produção (regra fixa da `specs/constitution.md`).

## Decisões
- k6 roda exclusivamente contra `develop` / `horacertaapp-staging.vercel.app` respeitando os limites do rate limiter ou usando rota/janela controlada de teste.
