import type {
  ContentMonth,
  ContentType,
  PublicContent,
  Page,
  SiteSettings,
  RelatedArticle,
} from './types'

import { publicApi } from '@/shared/api/publicApi'

export async function contents(
  options: {
    page?: number
    pageSize?: number
    type?: ContentType
    category?: string
    tag?: string
    sort?: string
    month?: string
    monthMode?: 'until' | 'exact'
  } = {},
): Promise<Page<PublicContent>> {
  const query = new URLSearchParams({
    page: String(options.page ?? 1),
    pageSize: String(options.pageSize ?? 12),
  })
  if (options.type) query.set('type', options.type)
  if (options.category) query.set('category', options.category)
  if (options.tag) query.set('tag', options.tag)
  if (options.sort) query.set('sort', options.sort)
  if (options.month) query.set('month', options.month)
  if (options.monthMode) query.set('monthMode', options.monthMode)
  const result = await publicApi<Page<PublicContent>>(`contents?${query}`)
  if (!result) throw new Error('Content API unavailable')
  return result
}

export async function contentMonths(
  options: { type?: ContentType; category?: string; tag?: string } = {},
): Promise<ContentMonth[]> {
  const query = new URLSearchParams({ type: options.type ?? 'POST' })
  if (options.category) query.set('category', options.category)
  if (options.tag) query.set('tag', options.tag)
  return (await publicApi<ContentMonth[]>(`contents/months?${query}`)) ?? []
}

export async function content(type: ContentType, slug: string): Promise<PublicContent | null> {
  return publicApi<PublicContent>(`contents/${type}/${encodeURIComponent(slug)}`)
}

export async function relatedArticles(slug: string): Promise<RelatedArticle[]> {
  try {
    return (
      (await publicApi<RelatedArticle[]>(
        `contents/ARTICLE/${encodeURIComponent(slug)}/related?limit=3`,
        1500,
      )) ?? []
    )
  } catch {
    // Recommendations are optional; a provider outage must not prevent reading.
    return []
  }
}

export async function siteSettings(): Promise<SiteSettings> {
  const result = await publicApi<SiteSettings>('settings')
  if (!result) throw new Error('Site settings unavailable')
  return result
}

export async function names(
  kind: 'categories' | 'tags',
  options?: { type?: ContentType },
): Promise<string[]> {
  const path = options?.type ? `${kind}?type=${encodeURIComponent(options.type)}` : kind
  const result = await publicApi<{ name: string }[]>(path)
  if (!result) throw new Error('Taxonomy unavailable')
  return result.map((item) => item.name)
}

export function contentPath(item: Pick<PublicContent, 'type' | 'slug'>): string {
  if (item.type === 'POST') return '/posts'
  return `/writing/${encodeURIComponent(item.slug)}`
}

export const typeNames: Record<ContentType, string> = { ARTICLE: '文章', POST: '帖子' }

export function firstSentence(markdown: string | null): string {
  const text =
    (markdown ?? '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[#>*_`~-]/g, '')
      .split(/\n|。|！|？/)
      .map((part) => part.trim())
      .find(Boolean) ?? ''
  return text.slice(0, 120)
}
