import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A timeline e eventualmente consistente por natureza (fan-out assincrono),
      // entao alguns segundos de dado velho no cliente sao aceitaveis.
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})
