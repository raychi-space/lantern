import 'server-only'
export type SearchHit = {
  id: string
  version: number
  type: 'article' | 'post'
  title: string
  snippet: string
  score: number
  href: string
}
export type SearchResult = { hits: SearchHit[]; nextOffset: number | null }
export async function search(
  params: URLSearchParams,
): Promise<{ result?: SearchResult; error?: 'invalid' | 'unavailable' }> {
  try {
    const response = await fetch(
      `${process.env.RAYCHI_API_URL ?? 'http://127.0.0.1:8080'}/api/v1/public/search?${params}`,
      { cache: 'no-store', signal: AbortSignal.timeout(5000) },
    )
    if (response.status === 400) return { error: 'invalid' }
    if (!response.ok) return { error: 'unavailable' }
    return { result: (await response.json()) as SearchResult }
  } catch {
    return { error: 'unavailable' }
  }
}
