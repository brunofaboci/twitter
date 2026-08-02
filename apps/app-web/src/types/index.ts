export interface User {
  id: string
  username: string
  displayName: string
  avatarUrl: string | null
}

export interface Tweet {
  id: string
  authorId: string
  author: User
  /** Maximo de 280 caracteres, validado tambem no servidor. */
  body: string
  createdAt: string
}

/**
 * A home timeline e paginada por cursor, nao por offset: o feed cresce pelo
 * topo enquanto o usuario rola, e offset faria itens repetirem ou sumirem.
 */
export interface TimelinePage {
  tweets: Tweet[]
  nextCursor: string | null
}
