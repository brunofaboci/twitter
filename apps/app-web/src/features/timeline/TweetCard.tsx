import { useState } from 'react'
import { ActionButton } from '@/components/ActionButton'
import { Avatar } from '@/components/Avatar'
import { Icon } from '@/components/Icon'
import { formatFullTime, formatShortTime } from '@/lib/formatTime'
import type { Tweet } from '@/types'
import './TweetCard.css'

interface TweetCardProps {
  tweet: Tweet
}

export function TweetCard({ tweet }: TweetCardProps) {
  // Curtir e so visual enquanto nao ha endpoint. O estado mora no componente
  // de proposito: sem servidor para confirmar, nao ha o que colocar no cache.
  const [liked, setLiked] = useState(Boolean(tweet.liked))
  const likeCount =
    (tweet.likeCount ?? 0) + (liked ? 1 : 0) - (tweet.liked ? 1 : 0)

  return (
    <article className="tweet">
      <Avatar user={tweet.author} size="md" />

      <div className="tweet__body">
        <header className="tweet__meta">
          <span className="tweet__name">{tweet.author.displayName}</span>
          <span className="tweet__handle">@{tweet.author.username}</span>
          <span className="tweet__sep" aria-hidden="true">
            ·
          </span>
          <time
            className="tweet__time"
            dateTime={tweet.createdAt}
            title={formatFullTime(tweet.createdAt)}
          >
            {formatShortTime(tweet.createdAt)}
          </time>
          <button className="tweet__more" type="button" aria-label="Mais">
            <Icon name="more" size={16} />
          </button>
        </header>

        <p className="tweet__text">{tweet.body}</p>

        <footer className="tweet__actions">
          <ActionButton
            kind="reply"
            icon="reply"
            label="Responder"
            count={tweet.replyCount}
          />
          <ActionButton
            kind="retweet"
            icon="retweet"
            label="Retuitar"
            count={tweet.retweetCount}
          />
          <ActionButton
            kind="like"
            icon="like"
            label={liked ? 'Descurtir' : 'Curtir'}
            count={likeCount}
            active={liked}
            onClick={() => setLiked((value) => !value)}
          />
          <ActionButton kind="share" icon="share" label="Compartilhar" />
        </footer>
      </div>
    </article>
  )
}
