import { useRef, useState, type FormEvent, type RefObject } from 'react'
import { Avatar } from '@/components/Avatar'
import { MAX_TWEET_LENGTH, type User } from '@/types'
import { usePublishTweet } from './useTimeline'
import './Composer.css'

interface ComposerProps {
  user: User
  /** O botao "Tweetar" da nav foca este textarea. */
  inputRef?: RefObject<HTMLTextAreaElement | null>
}

/** Raio e perimetro do anel do contador, para o strokeDasharray. */
const RING_RADIUS = 9
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

/** A partir daqui o X troca o anel pelo numero de caracteres restantes. */
const COUNTDOWN_FROM = 20

export function Composer({ user, inputRef }: ComposerProps) {
  const [body, setBody] = useState('')
  const publish = usePublishTweet()

  const fallbackRef = useRef<HTMLTextAreaElement>(null)
  const textareaRef = inputRef ?? fallbackRef

  const remaining = MAX_TWEET_LENGTH - body.length
  const overLimit = remaining < 0
  const empty = body.trim().length === 0
  const progress = Math.min(body.length / MAX_TWEET_LENGTH, 1)

  function resize(element: HTMLTextAreaElement) {
    element.style.height = 'auto'
    element.style.height = `${element.scrollHeight}px`
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (empty || overLimit || publish.isPending) return

    publish.mutate(
      { body: body.trim() },
      {
        onSuccess: () => {
          setBody('')
          if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'
          }
        },
      },
    )
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <Avatar user={user} size="lg" />

      <div className="composer__main">
        <label className="composer__label" htmlFor="composer-body">
          O que esta acontecendo?
        </label>
        <textarea
          id="composer-body"
          ref={textareaRef}
          className="composer__input"
          placeholder="O que esta acontecendo?"
          rows={1}
          value={body}
          onChange={(event) => {
            setBody(event.target.value)
            resize(event.target)
          }}
        />

        {publish.isError && (
          <p className="composer__error" role="alert">
            {publish.error.message}
          </p>
        )}

        <div className="composer__footer">
          {body.length > 0 &&
            (remaining <= COUNTDOWN_FROM ? (
              <span
                className={`composer__remaining${overLimit ? ' composer__remaining--over' : ''}`}
              >
                {remaining}
              </span>
            ) : (
              <svg
                className="composer__ring"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  cx="12"
                  cy="12"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--color-border)"
                  strokeWidth="2"
                />
                <circle
                  cx="12"
                  cy="12"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--color-accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={RING_LENGTH}
                  strokeDashoffset={RING_LENGTH * (1 - progress)}
                  transform="rotate(-90 12 12)"
                />
              </svg>
            ))}

          <button
            className="composer__submit"
            type="submit"
            disabled={empty || overLimit || publish.isPending}
          >
            {publish.isPending ? 'Enviando...' : 'Tweetar'}
          </button>
        </div>
      </div>
    </form>
  )
}
