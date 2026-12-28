import { parseMonth } from './post-query'

export type ArticleFilters = {
  month?: string
  articlesCategory?: string
  articlesTag?: string
}

export type ArchiveQuery = ArticleFilters & {
  articlesPage?: number
}

export function filterValue(value?: string | string[]): string | undefined {
  return (Array.isArray(value) ? value[0] : value)?.trim() || undefined
}

export function archiveHref(filters: ArchiveQuery): string {
  const query = new URLSearchParams()
  const month = parseMonth(filters.month)
  if (month) query.set('month', month)
  const category = filters.articlesCategory?.trim()
  if (category) query.set('articlesCategory', category)
  const tag = filters.articlesTag?.trim()
  if (tag) query.set('articlesTag', tag)
  if (filters.articlesPage && Number.isInteger(filters.articlesPage) && filters.articlesPage > 1) {
    query.set('articlesPage', String(filters.articlesPage))
  }
  return query.size ? `/archive?${query}` : '/archive'
}
