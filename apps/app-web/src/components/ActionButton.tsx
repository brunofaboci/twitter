import { Icon, type IconName } from '@/components/Icon'
import './ActionButton.css'

/** Cada acao tem a sua cor de hover; ver os tokens --color-like/-retweet. */
export type ActionKind = 'reply' | 'retweet' | 'like' | 'share'

interface ActionButtonProps {
  kind: ActionKind
  icon: IconName
  /** Lido por leitor de tela; o botao so mostra o icone e o numero. */
  label: string
  count?: number
  active?: boolean
  onClick?: () => void
}

const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact' })

export function ActionButton({
  kind,
  icon,
  label,
  count,
  active = false,
  onClick,
}: ActionButtonProps) {
  return (
    <button
      className={`action action--${kind}${active ? ' action--active' : ''}`}
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={onClick ? active : undefined}
    >
      {/* O disco de hover fica atras do icone, nao do numero — por isso o span. */}
      <span className="action__icon">
        <Icon name={icon} size={18} filled={active && kind === 'like'} />
      </span>
      {count !== undefined && (
        <span className="action__count">{compact.format(count)}</span>
      )}
    </button>
  )
}
