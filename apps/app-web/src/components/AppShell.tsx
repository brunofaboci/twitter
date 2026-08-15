import type { ReactNode } from 'react'
import './AppShell.css'

interface AppShellProps {
  nav: ReactNode
  children: ReactNode
  aside?: ReactNode
}

/**
 * O esqueleto de tres colunas: navegacao, coluna principal e a lateral.
 *
 * As duas laterais sao `position: sticky` e so a do meio rola — e o que faz a
 * nav continuar visivel num feed infinito. Como fica em `components/`, a
 * proxima tela (perfil, um /design) reusa sem copiar o grid.
 */
export function AppShell({ nav, children, aside }: AppShellProps) {
  return (
    <div className="shell">
      <div className="shell__nav">{nav}</div>
      <main className="shell__main">{children}</main>
      {aside && <aside className="shell__aside">{aside}</aside>}
    </div>
  )
}
