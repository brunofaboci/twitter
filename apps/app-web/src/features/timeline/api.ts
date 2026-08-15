import type { TimelinePage, Tweet } from '@/types'
import { CURRENT_USER, MOCK_TWEETS } from './mockData'

/**
 * A fronteira com o servidor. Hoje devolve o mock; a assinatura ja e a que a
 * API vai ter, entao quando `GET /api/v1/timeline/home` e `POST /api/v1/tweets`
 * existirem, **este arquivo e o unico que muda**:
 *
 *   export function fetchTimelinePage({ cursor, limit }: TimelinePageParams) {
 *     const query = new URLSearchParams({ limit: String(limit) })
 *     if (cursor) query.set('cursor', cursor)
 *     return apiFetch<TimelinePage>(`/timeline/home?${query}`)
 *   }
 *
 * Ver src/lib/apiClient.ts.
 */

/**
 * O usuario da sessao. Sai por aqui, e nao direto do mock, para a tela
 * depender so desta fronteira — quando houver JWT, vira um `useCurrentUser`
 * sem que nenhum componente mude de import.
 */
export { CURRENT_USER } from './mockData'

const PAGE_SIZE = 5

/** Atraso proposital: sem ele os estados de carregamento nunca aparecem. */
const LATENCY_MS = 300

interface TimelinePageParams {
  cursor?: string | null
  limit?: number
}

/**
 * O que foi publicado nesta sessao. Existe so para o tweet novo sobreviver a
 * um refetch — no lugar dele havera o MongoDB.
 */
let published: Tweet[] = []

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function fetchTimelinePage({
  cursor,
  limit = PAGE_SIZE,
}: TimelinePageParams): Promise<TimelinePage> {
  await delay(LATENCY_MS)

  const all = [...published, ...MOCK_TWEETS]

  // O cursor e o id do ultimo item da pagina anterior — a pagina seguinte
  // comeca logo depois dele. E o mesmo contrato que o endpoint vai cumprir,
  // com o score do sorted set no lugar do indice do array.
  const start = cursor ? all.findIndex((tweet) => tweet.id === cursor) + 1 : 0
  const tweets = all.slice(start, start + limit)
  const nextCursor =
    start + limit < all.length ? (tweets.at(-1)?.id ?? null) : null

  return { tweets, nextCursor }
}

export async function createTweet({ body }: { body: string }): Promise<Tweet> {
  await delay(LATENCY_MS)

  const tweet: Tweet = {
    id: `tw-${Date.now()}`,
    authorId: CURRENT_USER.id,
    author: CURRENT_USER,
    body,
    createdAt: new Date().toISOString(),
    replyCount: 0,
    retweetCount: 0,
    likeCount: 0,
    liked: false,
  }

  published = [tweet, ...published]
  return tweet
}
