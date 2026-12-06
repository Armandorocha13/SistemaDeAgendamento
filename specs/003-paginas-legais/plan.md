# 003 — Plano técnico

## Arquivos afetados
| Arquivo | Mudança |
| --- | --- |
| `app/privacidade/page.tsx` | Política de privacidade (LGPD) em linguagem direta |
| `app/termos/page.tsx` | Termos de uso para profissionais e clientes |
| `app/layout.tsx` | Links de Privacidade e Termos no rodapé |
| `app/not-found.tsx` | Página 404 amigável com retorno ao início |
| `app/error.tsx` | Tela de erro com `router.refresh()` + `reset()` |
| `app/loading.tsx` | Esqueleto global de carregamento |
| `components/ui/skeleton.tsx` | Componente `Skeleton` reutilizável |
| `app/painel/loading.tsx`, `app/espaco/[id]/loading.tsx` | Skeletons dedicados para as telas principais (pendente) |

## Decisões técnicas
- Páginas legais estáticas em Next.js App Router sem chamadas ao banco.
- `error.tsx` usa `startTransition` com `router.refresh()` antes de `reset()` para revalidar Server Components ao tentar novamente.
- Animações de abertura (`BrandIntro`) e rolagem (`ScrollEffects`) respeitam `prefers-reduced-motion`.

## Riscos e plano de volta
| Risco | Como reduzir | Como voltar atrás |
| --- | --- | --- |
| Texto jurídico incompleto antes da revisão | Marcar revisão com advogado como pendência obrigatória antes de divulgação ampla | Atualizar conteúdo estático nas rotas `/privacidade` e `/termos` |
| E-mail de contato genérico (`privacidade@...`) | Configurar caixa real ou redirecionamento antes de divulgar | Editar constante de contato em `app/privacidade/page.tsx` |

## Testes
| Requisito | Tipo de teste | Arquivo |
| --- | --- | --- |
| Renderização das rotas legais, 404 e carregamento | Build estático + validação manual em navegador | `pnpm build` e revisão no staging |
