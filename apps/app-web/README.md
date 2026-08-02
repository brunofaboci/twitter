# app-web

Vite + React 19 + TypeScript. Consome o app-api em `/api/v1`, que em
desenvolvimento e repassado pelo proxy do Vite e em producao pelo nginx — nos
dois casos mesma origem, para que a timeline nao pague preflight de CORS.

Roda em container — ver o [README da raiz](../../README.md).

## Onde as coisas ficam

| Caminho | Papel |
| --- | --- |
| [src/styles/tokens.css](src/styles/tokens.css) | design system: cores, tipografia, espacamento |
| [src/components/](src/components/) | pecas reutilizaveis (`Card`, `Chip`, `PipelineNode`) |
| [src/features/](src/features/) | telas por dominio (`timeline`, `auth`) |
| [src/lib/apiClient.ts](src/lib/apiClient.ts) | fetch com token e tratamento de erro da API |
| [src/lib/queryClient.ts](src/lib/queryClient.ts) | React Query |
| [src/types/index.ts](src/types/index.ts) | contratos compartilhados com a API |

## Design system

Componente nao escreve cor literal, so token. A cor da borda de um no do
diagrama diz o **papel** dele, nao qual peca e: `--role-client`, `--role-edge`
(load balancer), `--role-compute` (app server, worker) e `--role-stateful`
(fila, cache, banco).
