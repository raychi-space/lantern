import 'server-only'
import { PublicApiError, publicApi } from '@/shared/api/publicApi'

export type SearchHit = {
  id: string
  version: number
  type: 'article' | 'post'
  title: string
  snippet: string
  score: number
  href: string
  bodyMarkdown?: string | null
  publishedAt?: string | null
  tags?: string[] | null
}
export type SearchResult = { hits: SearchHit[]; nextOffset: number | null }

export async function search(
  params: URLSearchParams,
): Promise<{ result?: SearchResult; error?: 'invalid' | 'unavailable' }> {
  try {
    const result = await publicApi<SearchResult>(`search?${params}`)
    return result ? { result } : { error: 'unavailable' }
  } catch (error) {
    if (error instanceof PublicApiError && error.status === 400) {
      return { error: 'invalid' }
    }
    return { error: 'unavailable' }
  }
}
