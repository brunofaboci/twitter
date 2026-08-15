import { useEffect, useRef } from 'react'

/**
 * Devolve a ref de uma sentinela para colocar no fim da lista: quando ela se
 * aproxima da viewport, `onReachEnd` dispara e a proxima pagina e buscada.
 *
 * `rootMargin` generoso de proposito — a pagina seguinte comeca a carregar
 * antes de o usuario chegar ao fim, entao a rolagem nao trava esperando.
 */
export function useInfiniteScroll(onReachEnd: () => void, enabled: boolean) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const callbackRef = useRef(onReachEnd)

  // A callback muda a cada render (depende do estado da query); guardar numa
  // ref evita reassinar o observer toda vez.
  useEffect(() => {
    callbackRef.current = onReachEnd
  }, [onReachEnd])

  useEffect(() => {
    const node = sentinelRef.current
    if (!enabled || !node) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) callbackRef.current()
      },
      { rootMargin: '400px' },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled])

  return sentinelRef
}
