import './Chip.css'

interface ChipProps {
  children: string
  /** `subject` rotula assunto (quase preto); `edge`, aresta entre nos (branco). */
  variant?: 'subject' | 'edge' | 'danger'
}

/** Rotulo curto em monoespacada. Ver os tokens --chip-* e --pill-*. */
export function Chip({ children, variant = 'subject' }: ChipProps) {
  return <span className={`chip chip--${variant}`}>{children}</span>
}
