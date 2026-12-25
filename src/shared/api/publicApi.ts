import 'server-only'
import { cache } from 'react'

const base = process.env.RAYCHI_API_URL ?? 'http://127.0.0.1:8080'

export class PublicApiError extends Error {
  readonly status: number
  constructor(status: number) {
    super(`Public API returned ${status}`)
    this.name = 'PublicApiError'
    this.status = status
  }
}

export const publicApi = cache(async function publicApi<T>(
  path: string,
  timeout = 5000,
): Promise<T | null> {
  const response = await fetch(`${base}/api/v1/public/${path}`, {
    cache: 'no-store',
    signal: AbortSignal.timeout(timeout),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new PublicApiError(response.status)
  return response.json() as Promise<T>
})
