import type { ReactNode } from 'react'
import './Card.css'

interface CardProps {
  title?: string
  children: ReactNode
}

/** Superficie navy sobre o canvas azul. Container padrao de conteudo. */
export function Card({ title, children }: CardProps) {
  return (
    <section className="card">
      {title && <h2 className="card__title">{title}</h2>}
      {children}
    </section>
  )
}
