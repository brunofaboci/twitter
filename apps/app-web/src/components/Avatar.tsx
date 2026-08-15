import type { User } from '@/types'
import './Avatar.css'

interface AvatarProps {
  user: Pick<User, 'displayName' | 'username' | 'avatarUrl'>
  size?: 'sm' | 'md' | 'lg'
}

/** As quatro variacoes de tom, escolhidas por hash do nome. Ver tokens.css. */
const TINTS = 4

function tintFor(username: string): number {
  let hash = 0
  for (const char of username) hash = (hash + char.codePointAt(0)!) % TINTS
  return hash
}

function initials(displayName: string): string {
  return displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}

/**
 * Foto do usuario, ou as iniciais quando nao ha uma. Sem imagem externa: o
 * front precisa subir igual sem rede, e o mock nao tem avatares de verdade.
 */
export function Avatar({ user, size = 'md' }: AvatarProps) {
  if (user.avatarUrl) {
    return (
      <img
        className={`avatar avatar--${size}`}
        src={user.avatarUrl}
        alt={user.displayName}
      />
    )
  }

  return (
    <span
      className={`avatar avatar--${size} avatar--tint-${tintFor(user.username)}`}
      aria-hidden="true"
    >
      {initials(user.displayName)}
    </span>
  )
}
