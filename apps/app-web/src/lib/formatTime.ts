const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY

const shortDate = new Intl.DateTimeFormat('pt-BR', {
  day: 'numeric',
  month: 'short',
})

const fullDate = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'long',
  timeStyle: 'short',
})

/**
 * O carimbo curto do feed: `agora`, `12m`, `5h`, `3d` e, acima de uma semana,
 * a data. `Intl` resolve sem dependencia.
 */
export function formatShortTime(iso: string, now: number = Date.now()): string {
  const elapsed = now - new Date(iso).getTime()

  if (elapsed < MINUTE) return 'agora'
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)}m`
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)}h`
  if (elapsed < WEEK) return `${Math.floor(elapsed / DAY)}d`

  return shortDate.format(new Date(iso))
}

/** A data por extenso, para o `title` do carimbo abreviado. */
export function formatFullTime(iso: string): string {
  return fullDate.format(new Date(iso))
}
