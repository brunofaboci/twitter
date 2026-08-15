import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query'
import type { TimelinePage } from '@/types'
import { createTweet, fetchTimelinePage } from './api'

const TIMELINE_KEY = ['timeline', 'home']

/**
 * A home timeline, pagina a pagina. `getNextPageParam` le o `nextCursor` que a
 * pagina anterior devolveu — quando ele vem nulo, o React Query entende que
 * acabou e `hasNextPage` fica falso.
 */
export function useTimeline() {
  return useInfiniteQuery({
    queryKey: TIMELINE_KEY,
    queryFn: ({ pageParam }) => fetchTimelinePage({ cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  })
}

/**
 * Publicar insere o tweet no topo da primeira pagina em cache, em vez de
 * invalidar a query inteira: invalidar descartaria todas as paginas que o
 * usuario ja rolou.
 */
export function usePublishTweet() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createTweet,
    onSuccess: (tweet) => {
      queryClient.setQueryData<InfiniteData<TimelinePage, string | null>>(
        TIMELINE_KEY,
        (current) => {
          const [firstPage, ...rest] = current?.pages ?? []
          if (!current || !firstPage) return current

          return {
            ...current,
            pages: [
              { ...firstPage, tweets: [tweet, ...firstPage.tweets] },
              ...rest,
            ],
          }
        },
      )
    },
  })
}
