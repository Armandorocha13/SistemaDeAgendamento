# 001 — Auditoria e blindagem de segurança

**Sprint:** 1 · **Status:** aprovada · **Data:** 2026-12-04

## Objetivo
Fechar as portas que não precisam estar abertas e proteger as que precisam, sem piorar a experiência de quem agenda.

## Histórias de usuário
- Como cliente, quero que só eu veja e mexa nos meus horários, mesmo que alguém saiba meu WhatsApp.
- Como profissional, quero que ninguém descubra minha senha tentando várias vezes.
- Como dono, quero saber exatamente quais portas o sistema tem abertas.

## Requisitos
| ID | Requisito | Prioridade |
| --- | --- | --- |
| SEC-01 | Inventário de rotas e ações em `endpoints.md` | Alta |
| SEC-02 | Toda ação protegida confere o dono do registro; testes de IDOR documentados | Alta |
| SEC-03 | "Meus horários", remarcar e cancelar exigem o link secreto do agendamento (token aleatório de 32+ bytes, guardado só como hash). Só o WhatsApp não basta. WhatsApp sai da URL | Alta |
| SEC-04 | Limite de tentativas: login 5/min por IP; cadastro 3/h por IP; agendamento 10/h por WhatsApp e 30/h por IP | Alta |
| SEC-05 | Cabeçalhos: CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy | Média |
| SEC-06 | Senha mínima de 8 caracteres no cadastro e na troca de senha | Média |
| SEC-07 | Regra de lint proibindo `$queryRawUnsafe` e `$executeRawUnsafe` | Média |
| SEC-08 | `pnpm audit` sem achado alto/crítico; chave Stripe antiga revogada (dono) | Média |
| SEC-09 | Proteção contra robôs (Vercel BotID ou firewall) nas ações públicas | Baixa |

## Critérios de aceite
- **SEC-03** — Dado o WhatsApp de outra pessoa, quando abro "Meus horários" sem o link, então não vejo nenhum agendamento dela.
- **SEC-03** — Dado o link recebido na tela de sucesso, quando abro, então vejo, remarco e cancelo aquele horário.
- **SEC-02** — Dado o profissional A logado, quando chamo uma ação com o id de um registro do B, então nada muda.
- **SEC-04** — Dado 6 tentativas de login erradas em 1 minuto, quando tento a 7ª, então recebo "muitas tentativas".
- **SEC-05** — Dado o site, quando consulto os cabeçalhos, então todos os da lista estão presentes.
- **SEC-06** — Dado o cadastro, quando uso senha de 7 caracteres, então recebo erro.

## Fora de escopo
- Código por WhatsApp (decisão D3: link secreto). Testes automatizados completos (Sprint 2).

## Decisões
- Limite de tentativas guardado no próprio Postgres (tabela `limites_acesso`), sem serviço extra.
- Agendamentos antigos (antes do link) recebem token na migration; o cliente acessa pelo link enviado na confirmação do WhatsApp pelo profissional.
