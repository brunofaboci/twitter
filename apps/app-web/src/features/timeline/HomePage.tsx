import { useCallback, useRef } from 'react'
import { AppShell } from '@/components/AppShell'
import { SideNav } from '@/components/SideNav'
import { ArchitecturePanel } from '@/features/design/ArchitecturePanel'
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll'
import { CURRENT_USER } from './api'
import { Composer } from './Composer'
import { TweetCard } from './TweetCard'
import { useTimeline } from './useTimeline'
import './HomePage.css'

export function HomePage() {
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isError,
    isFetchingNextPage,
    isPending,
    refetch,
  } = useTimeline()

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage()
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  const sentinelRef = useInfiniteScroll(loadMore, hasNextPage)

  const tweets = data?.pages.flatMap((page) => page.tweets) ?? []

  return (
    <AppShell
      nav={
        <SideNav
          user={CURRENT_USER}
          onCompose={() => composerRef.current?.focus()}
        />
      }
      aside={<ArchitecturePanel />}
    >
      <header className="home__header">
        <h1 className="home__title">Home</h1>
        <div className="home__tabs">
          {/* O feed algoritmico nao existe neste desenho: a home timeline e,
              por definicao, os tweets de quem o usuario segue. */}
          <span
            className="home__tab"
            aria-disabled="true"
            title="Feed algoritmico nao faz parte deste exercicio"
          >
            Para voce
          </span>
          <span className="home__tab home__tab--active" aria-current="page">
            Seguindo
          </span>
        </div>
      </header>

      <Composer user={CURRENT_USER} inputRef={composerRef} />

      <div className="home__feed" aria-busy={isPending}>
        {isPending && <p className="home__status">Carregando a timeline...</p>}

        {isError && (
          <div className="home__status" role="alert">
            <p>Nao foi possivel carregar a timeline: {error.message}</p>
            <button
              className="home__retry"
              type="button"
              onClick={() => void refetch()}
            >
              Tentar de novo
            </button>
          </div>
        )}

        {!isPending && !isError && tweets.length === 0 && (
          <p className="home__status">
            Nada por aqui ainda. Siga alguem, ou publique o primeiro tweet.
          </p>
        )}

        {tweets.map((tweet) => (
          <TweetCard key={tweet.id} tweet={tweet} />
        ))}

        {/* A sentinela do scroll infinito: quando ela se aproxima da viewport,
            a proxima pagina e buscada pelo cursor. */}
        <div ref={sentinelRef} />

        {isFetchingNextPage && (
          <p className="home__status">Carregando mais...</p>
        )}

        {!hasNextPage && tweets.length > 0 && (
          <p className="home__status">Voce chegou ao fim.</p>
        )}
      </div>
    </AppShell>
  )
}
