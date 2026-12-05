import { ArticleDetail } from './ArticleDetail'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ContentCard } from './ContentCard'
import { PostTimeline } from './PostTimeline'
import { ReadingReturnFocus } from './ReadingReturnFocus'
import { content, contents, relatedArticles } from '../api'
import type { ReadingOrigin } from '../reading-origin'
import type { ContentType, PublicContent } from '../types'
import type { ReactNode } from 'react'
import { PageTransition } from '@/shared/ui/PageTransition'
import { PageIntro } from '@/shared/ui/PageIntro'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Pagination } from '@/shared/ui/Pagination'

const labels = {
  ARTICLE: { title: '文章', path: '/writing' },
  POST: { title: '帖子', path: '/posts' },
}

export async function ContentList({
  type,
  page,
  tag,
}: {
  type: ContentType
  page: number
  tag?: string
}) {
  const result = await contents({ type, page, pageSize: 12, tag })
  const info = labels[type]
  const query = (nextPage: number) => {
    const params = new URLSearchParams({ page: String(nextPage) })
    if (tag) params.set('tag', tag)
    return `${info.path}?${params}`
  }
  return (
    <PageTransition>
      <main className="inner-page">
        <PageIntro kicker={type} title={info.title} />
        {type === 'ARTICLE' && <ReadingReturnFocus />}
        {type === 'POST' && tag && (
          <div className="post-active-tag">
            <span>正在查看 #{tag}</span>
            <Link href="/posts">查看全部帖子 ×</Link>
          </div>
        )}
        {result.items.length ? (
          type === 'POST' ? (
            <PostTimeline items={result.items} />
          ) : (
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
          )
        ) : (
          <EmptyState>这里暂时还没有已发布内容。</EmptyState>
        )}
        <Pagination
          prev={page > 1 ? query(page - 1) : undefined}
          next={page * result.pageSize < result.total ? query(page + 1) : undefined}
        />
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
  const item = await content(type, slug)
  if (!item) notFound()
  if (type === 'POST')
    return (
      <PageTransition>
        <main className="inner-page post-detail-page">
          <h1 className="sr-only">{item.title || '帖子'}</h1>
          <Link href="/posts" className="back-link" transitionTypes={['nav-back']}>
            ← 返回帖子时间线
          </Link>
          <PostTimeline items={[item]} linkToDetail={false} />
          {footer?.(item)}
        </main>
      </PageTransition>
    )
  return (
    <ArticleDetail
      item={item}
      related={await relatedArticles(item.slug)}
      origin={origin}
      footer={footer?.(item)}
    />
  )
}
