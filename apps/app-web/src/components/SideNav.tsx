import { Link, NavLink } from 'react-router-dom'
import { Avatar } from '@/components/Avatar'
import { Icon, type IconName } from '@/components/Icon'
import type { User } from '@/types'
import './SideNav.css'

interface SideNavProps {
  user: User
  /** Foca o composer — e o que o botao "Tweetar" faz enquanto nao ha modal. */
  onCompose: () => void
}

interface NavItem {
  label: string
  icon: IconName
  /** Sem `to`, o item aparece desabilitado: a rota ainda nao existe. */
  to?: string
}

const ITEMS: NavItem[] = [
  { label: 'Home', icon: 'home', to: '/home' },
  { label: 'Explorar', icon: 'search' },
  { label: 'Notificacoes', icon: 'bell' },
  { label: 'Perfil', icon: 'user' },
]

/**
 * A navegacao da esquerda. Só `Home` navega — os outros tres ficam
 * desabilitados em vez de apontar para uma rota inexistente, que levaria o
 * usuario de volta para a home pelo catch-all e pareceria um bug.
 */
export function SideNav({ user, onCompose }: SideNavProps) {
  return (
    <nav className="nav" aria-label="Navegacao principal">
      {/* Link, nao <a href>: um anchor cru recarregaria o SPA inteiro. */}
      <Link className="nav__logo" to="/home" aria-label="Inicio">
        <Icon name="logo" size={26} />
      </Link>

      <ul className="nav__items">
        {ITEMS.map(({ label, icon, to }) => (
          <li key={label}>
            {to ? (
              <NavLink className="nav__item" to={to}>
                {({ isActive }) => (
                  <>
                    <Icon name={icon} filled={isActive} size={24} />
                    <span className="nav__label">{label}</span>
                  </>
                )}
              </NavLink>
            ) : (
              <button
                className="nav__item"
                type="button"
                disabled
                title="Ainda nao implementado"
              >
                <Icon name={icon} size={24} />
                <span className="nav__label">{label}</span>
              </button>
            )}
          </li>
        ))}
      </ul>

      <button className="nav__compose" type="button" onClick={onCompose}>
        <span className="nav__compose-label">Tweetar</span>
        <span className="nav__compose-icon" aria-hidden="true">
          +
        </span>
      </button>

      <div className="nav__user">
        <Avatar user={user} size="md" />
        <span className="nav__user-names">
          <strong className="nav__user-name">{user.displayName}</strong>
          <span className="nav__user-handle">@{user.username}</span>
        </span>
      </div>
    </nav>
  )
}
