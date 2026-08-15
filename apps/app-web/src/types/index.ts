export interface User {
  id: string
  username: string
  displayName: string
  avatarUrl: string | null
}

/** Espelha `Tweet::MAX_BODY_LENGTH` no app-api. */
export const MAX_TWEET_LENGTH = 280

export interface Tweet {
  id: string
  authorId: string
  author: User
  /** Maximo de 280 caracteres, validado tambem no servidor. */
  body: string
  createdAt: string

  /**
   * Metricas de engajamento. Opcionais de proposito: a API ainda nao as
   * produz, e nada no desenho atual as persiste — hoje vem do mock. Quando
   * existirem, viram obrigatorias aqui.
   */
  replyCount?: number
  retweetCount?: number
  likeCount?: number
  liked?: boolean
}

/**
 * A home timeline e paginada por cursor, nao por offset: o feed cresce pelo
 * topo enquanto o usuario rola, e offset faria itens repetirem ou sumirem.
 */
export interface TimelinePage {
  tweets: Tweet[]
  nextCursor: string | null
}
