/**
 * Reading return: the entry a reader left to open an article.
 *
 * The origin travels as one explicit `from` parameter on server-rendered
 * article links, so it survives open-in-new-tab, keyboard activation and a
 * cold load of the article URL. It is never trusted: `parseReadingOrigin`
 * rebuilds the target from an allowlist of this site's own routes and
 * parameters, so a crafted value can only fall back to the deterministic
 * article list.
 */

export const READING_ORIGIN_PARAM = 'from'
export const RESULT_ANCHOR_PREFIX = 'result-'
export const DEFAULT_READING_RETURN_HREF = '/writing'

const ORIGIN_BASE = 'https://reading-origin.invalid'
const MAX_VALUE_LENGTH = 4096
const MAX_QUERY_LENGTH = 200
const RESULT_ANCHOR = /^result-[A-Za-z0-9_-]{1,120}$/

export type ReadingSearchType = 'article' | 'post'
export type ReadingOriginRoute = '/' | '/writing' | '/search'

export type ReadingOrigin = {
  route: ReadingOriginRoute
  query?: { page?: number; q?: string; type?: ReadingSearchType; offset?: number }
  /** Anchor id of the result row the reader activated. */
  anchor?: string
}

/** Result rows are focusable anchors with an id a fragment can address. */
export function resultAnchorId(id: string | null | undefined): string | undefined {
  const value = (id ?? '').trim()
  const safe = value.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120)
  return safe ? `${RESULT_ANCHOR_PREFIX}${safe}` : undefined
}

function isResultAnchor(value: string): boolean {
  return RESULT_ANCHOR.test(value)
}

/** Positive integers only; anything else is dropped rather than clamped. */
function positiveInt(value: string | null): number | undefined {
  if (!value || !/^\d+$/.test(value)) return undefined
  const parsed = Number(value)
  return parsed > 0 && Number.isSafeInteger(parsed) ? parsed : undefined
}

/**
 * The origin as an internal path with an optional fragment. Only allowlisted
 * parameters are written, and the query text is bounded to what search accepts.
 */
export function serializeReadingOrigin(origin: ReadingOrigin): string {
  const query = new URLSearchParams()
  if (origin.route === '/writing' && origin.query?.page && origin.query.page > 1)
    query.set('page', String(origin.query.page))
  if (origin.route === '/search') {
    const q = origin.query?.q?.trim()
    // The search API rejects anything longer, so the tail cannot be a result.
    if (q) query.set('q', q.slice(0, MAX_QUERY_LENGTH))
    if (origin.query?.type) query.set('type', origin.query.type)
    if (origin.query?.offset && origin.query.offset > 0)
      query.set('offset', String(origin.query.offset))
  }
  const anchor = origin.anchor && isResultAnchor(origin.anchor) ? `#${origin.anchor}` : ''
  return `${origin.route}${query.size ? `?${query}` : ''}${anchor}`
}

/**
 * Validate and rebuild an origin. Non-internal URLs, unknown routes and
 * unusable search queries resolve to `null`, which callers render as the
 * deterministic `/writing` return; unknown parameters are dropped.
 */
export function parseReadingOrigin(value: unknown): ReadingOrigin | null {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (
    !raw ||
    raw.length > MAX_VALUE_LENGTH ||
    !raw.startsWith('/') ||
    raw.startsWith('//') ||
    raw.includes('\\')
  )
    return null
  let url: URL
  try {
    url = new URL(raw, ORIGIN_BASE)
  } catch {
    return null
  }
  if (url.origin !== ORIGIN_BASE) return null
  const route = url.pathname
  if (route !== '/' && route !== '/writing' && route !== '/search') return null
  const anchor = restoreAnchorFromHash(url.hash)
  if (route === '/') return anchor ? { route, anchor } : { route }
  if (route === '/writing') {
    const page = positiveInt(url.searchParams.get('page'))
    return {
      route,
      ...(page ? { query: { page } } : {}),
      ...(anchor ? { anchor } : {}),
    }
  }
  const q = (url.searchParams.get('q') ?? '').trim()
  if (!q || q.length > MAX_QUERY_LENGTH) return null
  const type = url.searchParams.get('type')
  const offset = positiveInt(url.searchParams.get('offset'))
  return {
    route,
    query: {
      q,
      ...(type === 'article' || type === 'post' ? { type } : {}),
      ...(offset && offset <= 200_000 ? { offset } : {}),
    },
    ...(anchor ? { anchor } : {}),
  }
}

/** Reads the origin from an article page's resolved search parameters. */
export function readingOriginFromParams(
  params: Record<string, string | string[] | undefined>,
): ReadingOrigin | null {
  return parseReadingOrigin(params[READING_ORIGIN_PARAM])
}

/** Article link carrying its origin; paths that already carry state are left alone. */
export function articleHrefWithOrigin(path: string, origin: ReadingOrigin): string {
  if (path.includes('?') || path.includes('#')) return path
  const value = serializeReadingOrigin(origin)
  const params = new URLSearchParams({ [READING_ORIGIN_PARAM]: value })
  return `${path}?${params}`
}

/** Return target for the article header and the article end. */
export function readingReturnHref(origin?: ReadingOrigin | null): string {
  return origin ? serializeReadingOrigin(origin) : DEFAULT_READING_RETURN_HREF
}

export function readingReturnLabel(origin?: ReadingOrigin | null): string {
  if (origin?.route === '/') return '← 返回首页'
  if (origin?.route === '/search') return '← 返回搜索结果'
  return '← 返回文章列表'
}

/** The result anchor a fragment addresses, or nothing to restore. */
export function restoreAnchorFromHash(hash: string | null | undefined): string | undefined {
  if (!hash || !hash.startsWith('#')) return undefined
  let value = hash.slice(1)
  try {
    value = decodeURIComponent(value)
  } catch {
    return undefined
  }
  return isResultAnchor(value) ? value : undefined
}
