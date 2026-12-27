import { ArticleDetail } from './ArticleDetail'
import { notFound } from 'next/navigation'
import { ContentCard } from './ContentCard'
import { PostInfiniteFeed } from './PostInfiniteFeed'
import { PostsShell } from './PostsShell'
import { ReadingReturnFocus } from './ReadingReturnFocus'
import { content, contentMonths, contents, names, relatedArticles } from '../api'
import { parseMonth } from '../post-query'
import { type ReadingOrigin } from '../reading-origin'
import type { ContentType, PublicContent } from '../types'
import type { ReactNode } from 'react'
import { ContentSwap } from '@/shared/ui/ContentSwap'
import { PageTransition } from '@/shared/ui/PageTransition'
import { PageIntro } from '@/shared/ui/PageIntro'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Pagination } from '@/shared/ui/Pagination'
import { formatShanghaiMonthLabel } from '@/shared/lib/date'

const labels = {
  ARTICLE: { title: '文章', path: '/writing' },
  POST: { title: '帖子', path: '/posts' },
}

const POST_FEED_PAGE_SIZE = 20

export async function ContentList({
  type,
  page,
  tag,
  month,
}: {
  type: ContentType
  page: number
  tag?: string
  month?: string
}) {
  const info = labels[type]
  if (type === 'POST') {
    const validMonth = parseMonth(month)
    const [result, months, tags] = await Promise.all([
      contents({
        type: 'POST',
        page: 1,
        pageSize: POST_FEED_PAGE_SIZE,
        tag,
        month: validMonth,
        monthMode: validMonth ? 'until' : undefined,
      }),
      contentMonths({ type: 'POST', tag }).catch(() => []),
      names('tags', { type: 'POST' }).catch(() => []),
    ])
    const filterNotes: string[] = []
    if (validMonth) filterNotes.push(`从 ${formatShanghaiMonthLabel(validMonth)} 向下展开`)
    if (tag) filterNotes.push(`标签 #${tag}`)
    const filtered = Boolean(validMonth || tag)

    return (
      <PostsShell
        kicker="Posts"
        title={info.title}
        basePath="/posts"
        months={months}
        tags={tags}
        activeMonth={validMonth}
        activeTag={tag}
        swapKey={`${tag ?? ''}|${validMonth ?? ''}`}
        filterNote={filterNotes.length > 0 ? filterNotes.join(' · ') : undefined}
        clearHref="/posts"
      >
        {result.items.length ? (
          <PostInfiniteFeed
            initialItems={result.items}
            total={result.total}
            pageSize={POST_FEED_PAGE_SIZE}
            tag={tag}
            month={validMonth}
          />
        ) : (
          <EmptyState inline={filtered}>
            {filtered ? '当前条件下暂无帖子。' : '这里暂时还没有已发布帖子。'}
          </EmptyState>
        )}
      </PostsShell>
    )
  }

  const result = await contents({ type, page, pageSize: 12, tag })
  const query = (nextPage: number) => {
    const params = new URLSearchParams({ page: String(nextPage) })
    if (tag) params.set('tag', tag)
    return `${info.path}?${params}`
  }
  return (
    <PageTransition>
      <main className="inner-page">
        <PageIntro kicker="Writing" title={info.title} />
        <ReadingReturnFocus />
        <ContentSwap swapKey={`${page}|${tag ?? ''}`}>
          {result.items.length ? (
            <div className="article-list">
              {result.items.map((item, index) => (
                <ContentCard
                  item={item}
                  featured={index === 0}
                  key={item.id}
                  origin={{ route: '/writing', query: { page } }}
                />
              ))}
            </div>
          ) : (
            <EmptyState>这里暂时还没有已发布内容。</EmptyState>
          )}
          <Pagination
            prev={page > 1 ? query(page - 1) : undefined}
            next={page * result.pageSize < result.total ? query(page + 1) : undefined}
          />
        </ContentSwap>
      </main>
    </PageTransition>
  )
}

export async function ContentDetail({
  type,
  slug,
  origin,
  footer,
}: {
  type: ContentType
  slug: string
  origin?: ReadingOrigin | null
  footer?: (item: PublicContent) => ReactNode
}) {
  if (type === 'POST') notFound()
  const item = await content(type, slug)
  if (!item) notFound()
  return (
    <ArticleDetail
      item={item}
      related={await relatedArticles(item.slug)}
      origin={origin}
      footer={footer?.(item)}
    />
  )
}
