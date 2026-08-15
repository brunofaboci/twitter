# app-web

Vite + React 19 + TypeScript. Consome o app-api em `/api/v1`, que em
desenvolvimento e repassado pelo proxy do Vite e em producao pelo nginx — nos
dois casos mesma origem, para que a timeline nao pague preflight de CORS.

Roda em container — ver o [README da raiz](../../README.md).

## Onde as coisas ficam

| Caminho | Papel |
| --- | --- |
| [src/styles/tokens.css](src/styles/tokens.css) | design system: cores, tipografia, espacamento |
| [src/components/](src/components/) | pecas reutilizaveis (`AppShell`, `SideNav`, `Avatar`, `Icon`, `Card`) |
| [src/features/](src/features/) | telas por dominio (`timeline`, `design`, `auth`) |
| [src/hooks/](src/hooks/) | hooks proprios (`useInfiniteScroll`) |
| [src/lib/apiClient.ts](src/lib/apiClient.ts) | fetch com token e tratamento de erro da API |
| [src/lib/queryClient.ts](src/lib/queryClient.ts) | React Query |
| [src/types/index.ts](src/types/index.ts) | contratos compartilhados com a API |

## Design system

Tema "Dim" do X: fundo `#15202b`, acento `#1d9bf0`, e o feed como uma coluna de
tweets separados por hairline — nao cards flutuando.

Componente nao escreve cor literal, so token. Onde um estado precisa de cor
propria (curtir, retuitar, o papel de um no do diagrama), a cor entra por uma
variavel local (`--action`, `--role`, `--tint`) para que a regra de estilo seja
uma so e o modificador de classe apenas escolha o valor.

O codigo de cores por **papel** sobreviveu a troca de tema, no painel de
arquitetura da coluna direita: `--role-client`, `--role-edge` (load balancer),
`--role-compute` (app server, worker) e `--role-stateful` (fila, cache, banco).

## Dados da timeline

Nao ha endpoints ainda. `src/features/timeline/api.ts` devolve `TimelinePage`
de mentira com os mesmos tipos que a API vai usar, paginado por cursor e
consumido por `useInfiniteQuery`. **E o unico arquivo que muda** quando
`GET /api/v1/timeline/home` existir — nenhum componente conhece o mock.

Sem dependencias novas de proposito: o `node_modules` vive dentro da imagem,
fora do bind mount, entao cada pacote custa um rebuild. Os icones sao SVG
inline em [src/components/Icon.tsx](src/components/Icon.tsx).
