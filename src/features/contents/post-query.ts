export const MONTH_RE = /^\d{4}-(?:0[1-9]|1[0-2])$/

export function parseMonth(value?: string | null): string | undefined {
  if (!value) return undefined
  const trimmed = value.trim()
  return MONTH_RE.test(trimmed) ? trimmed : undefined
}

export function buildPostsHref(
  basePath: '/posts' | '/archive/posts',
  params: {
    sort?: string
    month?: string
    tag?: string
    page?: number
  } = {},
): string {
  const query = new URLSearchParams()
  if (params.sort && params.sort !== 'latest') query.set('sort', params.sort)
  const month = parseMonth(params.month)
  if (month) query.set('month', month)
  const tag = params.tag?.trim()
  if (tag) query.set('tag', tag)
  if (params.page && Number.isInteger(params.page) && params.page > 1) {
    query.set('page', String(params.page))
  }
  const qs = query.toString()
  return qs ? `${basePath}?${qs}` : basePath
}
