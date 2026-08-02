const BASE_URL = import.meta.env.VITE_API_URL ?? '/api/v1'

export class ApiError extends Error {
  readonly status: number
  readonly details?: string[]

  constructor(status: number, message: string, details?: string[]) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

let authToken: string | null = null

export function setAuthToken(token: string | null) {
  authToken = token
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body) headers.set('Content-Type', 'application/json')
  if (authToken) headers.set('Authorization', `Bearer ${authToken}`)

  const response = await fetch(`${BASE_URL}${path}`, { ...init, headers })

  if (!response.ok) {
    // O formato do erro vem do Api::V1::BaseController: { error: { message, details } }.
    const payload = await response.json().catch(() => null)
    throw new ApiError(
      response.status,
      payload?.error?.message ?? response.statusText,
      payload?.error?.details,
    )
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
