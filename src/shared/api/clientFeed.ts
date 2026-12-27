export type ClientFeedResponse<T> =
  { ok: true; data: T } | { ok: false; rateLimited: boolean; status: number }

export async function fetchClientPostFeed<T>(
  params: URLSearchParams,
  signal?: AbortSignal,
): Promise<ClientFeedResponse<T>> {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
  const response = await fetch(`${basePath}/api/posts?${params.toString()}`, {
    cache: 'no-store',
    signal,
  })
  if (response.status === 429) {
    return { ok: false, rateLimited: true, status: 429 }
  }
  if (!response.ok) {
    return { ok: false, rateLimited: false, status: response.status }
  }
  const data = (await response.json()) as T
  return { ok: true, data }
}
