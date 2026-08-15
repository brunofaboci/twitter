import type { ReactNode } from 'react'

export type IconName =
  | 'logo'
  | 'home'
  | 'search'
  | 'bell'
  | 'user'
  | 'more'
  | 'reply'
  | 'retweet'
  | 'like'
  | 'share'

interface IconProps {
  name: IconName
  /**
   * Preenchido em vez de contornado — o estado ativo de `home` e de `like`.
   * As silhuetas foram escolhidas para funcionar dos dois jeitos.
   */
  filled?: boolean
  size?: number
}

/**
 * Icones em SVG inline. Nao ha biblioteca de icones de proposito: o
 * `node_modules` vive dentro da imagem do container, fora do bind mount, entao
 * cada dependencia nova custa um rebuild e derruba o HMR.
 *
 * Tudo em `currentColor`, para o icone herdar a cor de quem o contem — e o que
 * faz o hover do ActionButton pintar so trocando `color`.
 */
const PATHS: Record<IconName, ReactNode> = {
  // Sempre preenchido: e o logotipo, nao um icone de interface.
  logo: (
    <path
      fill="currentColor"
      stroke="none"
      d="M18.24 2.25h3.31l-7.23 8.26L22.83 21.75h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z"
    />
  ),
  home: <path d="M3.5 10.4 12 3.3l8.5 7.1V20a1 1 0 0 1-1 1h-4.6v-6H9.1v6H4.5a1 1 0 0 1-1-1z" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4.5 4.5" />
    </>
  ),
  bell: (
    <>
      <path d="M6 9.5a6 6 0 0 1 12 0V13l1.6 3.2a.5.5 0 0 1-.45.8H4.85a.5.5 0 0 1-.45-.8L6 13z" />
      <path d="M9.5 20a2.5 2.5 0 0 0 5 0" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4.2" />
      <path d="M4 20.5a8 8 0 0 1 16 0" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none" />
    </>
  ),
  reply: (
    <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4a2 2 0 0 1-2-2z" />
  ),
  retweet: (
    <>
      <path d="M4 10V8.5A3.5 3.5 0 0 1 7.5 5H17" />
      <path d="m14 2 3 3-3 3" />
      <path d="M20 14v1.5a3.5 3.5 0 0 1-3.5 3.5H7" />
      <path d="m10 22-3-3 3-3" />
    </>
  ),
  like: (
    <path d="M12 21.1 10.7 19.9C5.5 15.2 2 12.1 2 8.4 2 5.4 4.4 3 7.4 3c1.7 0 3.4.8 4.6 2.1C13.2 3.8 14.9 3 16.6 3 19.6 3 22 5.4 22 8.4c0 3.7-3.5 6.8-8.7 11.5z" />
  ),
  share: (
    <>
      <path d="M12 3v12" />
      <path d="m8 7 4-4 4 4" />
      <path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6" />
    </>
  ),
}

export function Icon({ name, filled = false, size = 22 }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  )
}
