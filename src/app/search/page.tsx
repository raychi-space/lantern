import Link from 'next/link'
import { search } from '@/features/search/api'
import {
  articleHrefWithOrigin,
  pageMetadata,
  ReadingReturnFocus,
  type ReadingOrigin,
  resultAnchorId,
} from '@/features/contents'
import { PageIntro } from '@/shared/ui/PageIntro'
import { EmptyState } from '@/shared/ui/EmptyState'
import { FilterLinks } from '@/shared/ui/FilterLinks'
import { PageTransition } from '@/shared/ui/PageTransition'
import { Pagination } from '@/shared/ui/Pagination'
import { RetryLink } from '@/shared/ui/RetryLink'

export async function generateMetadata() {
  return pageMetadata('搜索', '/search', '寻找文章和帖子中的文字。', false)
}

function searchQuery(q: string, type: string, offset = 0) {
  const query = new URLSearchParams()
  if (q) query.set('q', q)
  if (type) query.set('type', type)
  if (offset > 0) query.set('offset', String(offset))
  return query
}

function searchHref(q: string, type: string, offset = 0) {
  const query = searchQuery(q, type, offset)
  return query.size ? '/search?' + query : '/search'
}

function Snippet({ text, query }: { text: string; query: string }) {
  const needle = query.trim()
  if (!needle) return text
  return text.split(needle).map((part, index) => (
    <span key={index}>
      {index > 0 && <mark>{needle}</mark>}
      {part}
    </span>
  ))
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const q = typeof params.q === 'string' ? params.q.trim() : ''
  const type = params.type === 'article' || params.type === 'post' ? params.type : undefined
  const offset =
    typeof params.offset === 'string' && /^\d{1,7}$/.test(params.offset) ? Number(params.offset) : 0
  const currentHref = searchHref(q, type ?? '', offset)
  const { result, error } = q ? await search(searchQuery(q, type ?? '', offset)) : {}
  const invalid = error === 'invalid'
  const origin: ReadingOrigin = { route: '/search', query: { q, type, offset } }
  return (
    <PageTransition>
      <main className="inner-page search-page">
        <PageIntro title="搜索" />
        <ReadingReturnFocus />
        <form action={(process.env.RAYCHI_BASE_PATH ?? '') + '/search'} className="search-form">
          <label htmlFor="search-q" className="sr-only">
            搜索关键词
          </label>
          <input
            id="search-q"
            type="search"
            name="q"
            defaultValue={q}
            placeholder="搜索文章或帖子"
            maxLength={200}
            required
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? 'search-error' : undefined}
          />
          {type && <input type="hidden" name="type" value={type} />}
          <button type="submit">搜索</button>
        </form>
        {invalid && (
          <p id="search-error" role="alert">
            请输入 2～200 个字符的关键词。
          </p>
        )}
        <div className="search-toolbar">
          <FilterLinks
            label="筛选搜索结果"
            items={[
              { label: '全部', href: searchHref(q, ''), current: !type },
              { label: '文章', href: searchHref(q, 'article'), current: type === 'article' },
              { label: '帖子', href: searchHref(q, 'post'), current: type === 'post' },
            ]}
          />
          {result && (
            <span className="result-count" role="status">
              本页 {result.hits.length} {type === 'article' ? '篇' : '条'}
            </span>
          )}
        </div>
        {error === 'unavailable' ? (
          <EmptyState role="alert" action={<RetryLink href={currentHref} />}>
            搜索暂时不可用。
          </EmptyState>
        ) : invalid ? null : !q ? (
          <EmptyState>输入关键词开始搜索。</EmptyState>
        ) : result?.hits.length ? (
          <div className="search-results">
            {result.hits.map((hit) => {
              const anchor = resultAnchorId(hit.id)
              return (
                <Link
                  href={articleHrefWithOrigin(hit.href, { ...origin, anchor })}
                  id={anchor}
                  key={hit.id}
                  className="search-result"
                >
                  {!type && (
                    <span className="eyebrow">{hit.type === 'article' ? '文章' : '帖子'}</span>
                  )}
                  <h2>{hit.title}</h2>
                  <p>
                    <Snippet text={hit.snippet} query={q} />
                  </p>
                </Link>
              )
            })}
          </div>
        ) : (
          <EmptyState>没有找到匹配内容。可以换个关键词试试。</EmptyState>
        )}
        {result && (
          <Pagination
            label="搜索分页"
            prev={offset ? searchHref(q, type ?? '') : undefined}
            prevLabel="回到第一页"
            next={
              result.nextOffset != null ? searchHref(q, type ?? '', result.nextOffset) : undefined
            }
          />
        )}
      </main>
    </PageTransition>
  )
}
