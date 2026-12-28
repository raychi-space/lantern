import { searchOffset } from '../../shared/lib/search-offset.ts'

/**
 * Reading return: the entry a reader left to open an article or a post.
 *
 * The origin travels as one explicit `from` parameter on server-rendered
 * content links, so it survives open-in-new-tab, keyboard activation and a
 * cold load of the detail URL. It is never trusted: `parseReadingOrigin`
 * rebuilds the target from an allowlist of this site's own routes and
 * parameters, so a crafted value can only fall back to the deterministic
 * list for that content type.
 */

export const READING_ORIGIN_PARAM = 'from'
export const RESULT_ANCHOR_PREFIX = 'result-'
export const DEFAULT_READING_RETURN_HREF = '/writing'
export const DEFAULT_READING_RETURN_LABEL = '← 返回文章列表'
export const DEFAULT_POST_RETURN_HREF = '/posts'
export const DEFAULT_POST_RETURN_LABEL = '← 返回帖子时间线'

const ORIGIN_BASE = 'https://reading-origin.invalid'
const MAX_VALUE_LENGTH = 4096
const MAX_QUERY_LENGTH = 200
const MAX_FILTER_LENGTH = 100
const MAX_ARCHIVE_PAGE = 1_000_000

const RESULT_ANCHOR = /^result-[A-Za-z0-9_-]{1,120}$/
const MONTH_PATTERN = /^\d{4}-(?:0[1-9]|1[0-2])$/
const ORIGIN_ROUTES = ['/', '/writing', '/search', '/posts', '/archive'] as const
/** Detail links this module is willing to annotate; anything else is left alone. */
const CONTENT_DETAIL_PATH = /^\/(?:writing|posts)\/[^/?#\\]+$/

export type ReadingSearchType = 'article' | 'post'
export type ReadingSort = 'latest' | 'oldest' | 'title'
export type ReadingOriginRoute = (typeof ORIGIN_ROUTES)[number]

/** Only the parameters each route itself reads; the rest are never carried. */
export type ReadingOriginQuery = {
  page?: number
  tag?: string
  month?: string
  q?: string
  type?: ReadingSearchType
  offset?: number
  articlesSort?: ReadingSort
  postsSort?: ReadingSort
  articlesPage?: number
  postsPage?: number
  articlesCategory?: string
  articlesTag?: string
}

export type ReadingOrigin = {
  route: ReadingOriginRoute
  query?: ReadingOriginQuery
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

function isOriginRoute(route: string): route is ReadingOriginRoute {
  return (ORIGIN_ROUTES as readonly string[]).includes(route)
}

/** Positive integers only; anything else is dropped rather than clamped. */
function positiveInt(value: string | null): number | undefined {
  if (!value || !/^\d+$/.test(value)) return undefined
  const parsed = Number(value)
  return parsed > 0 && Number.isSafeInteger(parsed) ? parsed : undefined
}

/** A filter name as the list pages accept it: trimmed, non-empty and bounded. */
function cleanFilter(value: string | null | undefined): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed && trimmed.length <= MAX_FILTER_LENGTH ? trimmed : undefined
}

function cleanSort(value: string | null | undefined): ReadingSort | undefined {
  return value === 'latest' || value === 'oldest' || value === 'title' ? value : undefined
}

function cleanMonth(value: string | null | undefined): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return MONTH_PATTERN.test(trimmed) ? trimmed : undefined
}

/** A page number the archive itself would render, rather than clamp away. */
function archivePage(value: number | undefined): number | undefined {
  if (!value || !Number.isSafeInteger(value)) return undefined
  return value > 0 && value <= MAX_ARCHIVE_PAGE ? value : undefined
}

/** `..` and its encoded form only ever try to reach a route we did not allow. */
function hasDotSegment(raw: string): boolean {
  const path = raw.split(/[?#]/, 1)[0]
  return /%2e/i.test(path) || path.split('/').some((part) => part === '.' || part === '..')
}

function isContentDetailPath(path: string): boolean {
  if (typeof path !== 'string' || !CONTENT_DETAIL_PATH.test(path)) return false
  return !path.split('/').some((part) => part === '.' || part === '..')
}

/**
 * The origin as an internal path with an optional fragment. Only allowlisted
 * parameters are written, and the query text is bounded to what search accepts.
 */
export function serializeReadingOrigin(origin: ReadingOrigin): string {
  const query = new URLSearchParams()
  if (origin.route === '/writing' && origin.query?.page && origin.query.page > 1)
    query.set('page', String(origin.query.page))
  if (origin.route === '/posts') {
    const tag = cleanFilter(origin.query?.tag)
    if (origin.query?.page && origin.query.page > 1) query.set('page', String(origin.query.page))
    if (tag) query.set('tag', tag)
  }
  if (origin.route === '/search') {
    const q = origin.query?.q?.trim()
    // The search API rejects anything longer, so the tail cannot be a result.
    if (q) query.set('q', q.slice(0, MAX_QUERY_LENGTH))
    if (origin.query?.type) query.set('type', origin.query.type)
    const offset = searchOffset(origin.query?.offset)
    if (offset) query.set('offset', String(offset))
  }
  if (origin.route === '/archive') {
    // Keep month, sort, page and filters, so returning lands
    // on the archive exactly as the reader left it.
    const month = cleanMonth(origin.query?.month)
    const articlesSort = cleanSort(origin.query?.articlesSort)
    const postsSort = cleanSort(origin.query?.postsSort)
    const articlesPage = archivePage(origin.query?.articlesPage)
    const postsPage = archivePage(origin.query?.postsPage)
    const articlesCategory = cleanFilter(origin.query?.articlesCategory)
    const articlesTag = cleanFilter(origin.query?.articlesTag)
    if (month) query.set('month', month)
    if (articlesSort && articlesSort !== 'latest') query.set('articlesSort', articlesSort)
    if (postsSort && postsSort !== 'latest') query.set('postsSort', postsSort)
    if (articlesPage && articlesPage > 1) query.set('articlesPage', String(articlesPage))
    if (postsPage && postsPage > 1) query.set('postsPage', String(postsPage))
    if (articlesCategory) query.set('articlesCategory', articlesCategory)
    if (articlesTag) query.set('articlesTag', articlesTag)
  }
  const anchor = origin.anchor && isResultAnchor(origin.anchor) ? `#${origin.anchor}` : ''
  return `${origin.route}${query.size ? `?${query}` : ''}${anchor}`
}

/**
 * Validate and rebuild an origin. Non-internal URLs, unknown routes and
 * unusable search queries resolve to `null`, which callers render as the
 * deterministic return for that content type; unknown parameters are dropped.
 */
export function parseReadingOrigin(value: unknown): ReadingOrigin | null {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (
    !raw ||
    raw.length > MAX_VALUE_LENGTH ||
    !raw.startsWith('/') ||
    raw.startsWith('//') ||
    raw.includes('\\') ||
    hasDotSegment(raw)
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
  if (!isOriginRoute(route)) return null
  const anchor = restoreAnchorFromHash(url.hash)
  const withAnchor = (origin: ReadingOrigin): ReadingOrigin =>
    anchor ? { ...origin, anchor } : origin
  const withQuery = (query: ReadingOriginQuery): ReadingOrigin =>
    withAnchor(Object.keys(query).length ? { route, query } : { route })
  if (route === '/') return withAnchor({ route })
  if (route === '/writing') {
    const page = positiveInt(url.searchParams.get('page'))
    return withQuery(page ? { page } : {})
  }
  if (route === '/posts') {
    const page = positiveInt(url.searchParams.get('page'))
    const tag = cleanFilter(url.searchParams.get('tag'))
    return withQuery({ ...(page ? { page } : {}), ...(tag ? { tag } : {}) })
  }
  if (route === '/archive') {
    const month = cleanMonth(url.searchParams.get('month'))
    const articlesPage = archivePage(positiveInt(url.searchParams.get('articlesPage')))
    const postsPage = archivePage(positiveInt(url.searchParams.get('postsPage')))
    const articlesSort = cleanSort(url.searchParams.get('articlesSort'))
    const postsSort = cleanSort(url.searchParams.get('postsSort'))
    const articlesCategory = cleanFilter(url.searchParams.get('articlesCategory'))
    const articlesTag = cleanFilter(url.searchParams.get('articlesTag'))
    return withQuery({
      ...(month ? { month } : {}),
      ...(articlesSort ? { articlesSort } : {}),
      ...(postsSort ? { postsSort } : {}),
      ...(articlesPage ? { articlesPage } : {}),
      ...(postsPage ? { postsPage } : {}),
      ...(articlesCategory ? { articlesCategory } : {}),
      ...(articlesTag ? { articlesTag } : {}),
    })
  }
  const q = (url.searchParams.get('q') ?? '').trim()
  if (!q || q.length > MAX_QUERY_LENGTH) return null
  const type = url.searchParams.get('type')
  const offset = searchOffset(url.searchParams.get('offset'))
  return withAnchor({
    route,
    query: {
      q,
      ...(type === 'article' || type === 'post' ? { type } : {}),
      ...(offset ? { offset } : {}),
    },
  })
}

/** Reads the origin from a detail page's resolved search parameters. */
export function readingOriginFromParams(
  params: Record<string, string | string[] | undefined>,
): ReadingOrigin | null {
  return parseReadingOrigin(params[READING_ORIGIN_PARAM])
}

/**
 * Content link carrying its origin. Only this site's own `/writing/…` and
 * `/posts/…` detail paths are annotated; paths that already carry state, and
 * anything that is not an internal detail path, are left alone.
 */
export function contentHrefWithOrigin(path: string, origin: ReadingOrigin): string {
  if (!isContentDetailPath(path)) return path
  const value = serializeReadingOrigin(origin)
  if (value.length > MAX_VALUE_LENGTH) return path
  const params = new URLSearchParams({ [READING_ORIGIN_PARAM]: value })
  return `${path}?${params}`
}

export function readingReturnHref(
  origin?: ReadingOrigin | null,
  fallback: string = DEFAULT_READING_RETURN_HREF,
): string {
  return origin ? serializeReadingOrigin(origin) : fallback
}

export function readingReturnLabel(
  origin?: ReadingOrigin | null,
  fallback: string = DEFAULT_READING_RETURN_LABEL,
): string {
  if (origin?.route === '/') return '← 返回首页'
  if (origin?.route === '/search') return '← 返回搜索结果'
  if (origin?.route === '/archive') return '← 返回归档'
  if (origin?.route === '/posts') return DEFAULT_POST_RETURN_LABEL
  return fallback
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
