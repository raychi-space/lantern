import Link from 'next/link'
import { formatShanghaiMonthLabel, formatShanghaiSlashDate } from '@/shared/lib/date'
import { contentMonths, contentPath, contents, firstSentence, names } from '../api'
import { archiveHref, filterValue } from '../archive-query'
import { parseMonth } from '../post-query'
import { contentHrefWithOrigin, resultAnchorId, type ReadingOrigin } from '../reading-origin'
import type { PublicContent } from '../types'
import { PostsShell } from './PostsShell'
import { ReadingReturnFocus } from './ReadingReturnFocus'
import { Pagination } from '@/shared/ui/Pagination'
import { EmptyState } from '@/shared/ui/EmptyState'

type Params = {
  month?: string | string[]
  articlesPage?: string
  articlesCategory?: string | string[]
  articlesTag?: string | string[]
}

const archivePageSize = 50
const date = formatShanghaiSlashDate

const pageOf = (value?: string) =>
  /^\d+$/.test(value ?? '') && Number(value) > 0 && Number(value) <= 1000000 ? Number(value) : 1

function ArchiveRows({
  items,
  filtered = false,
  origin,
}: {
  items: PublicContent[]
  filtered?: boolean
  origin?: ReadingOrigin
}) {
  if (!items.length) {
    return (
      <EmptyState inline>
        {filtered ? '没有符合筛选条件的文章。' : '这里还没有已发布文章。'}
      </EmptyState>
    )
  }
  return (
    <div className="archive-list">
      {items.map((item) => {
        const anchor = origin ? resultAnchorId(item.id) : undefined
        const href =
          anchor && origin
            ? contentHrefWithOrigin(contentPath(item), { ...origin, anchor })
            : contentPath(item)
        return (
          <Link
            className="archive-entry"
            href={href}
            id={anchor}
            key={item.id}
            prefetch={false}
            transitionTypes={['nav-forward']}
          >
            <time dateTime={item.publishedAt}>{date(item.publishedAt)}</time>
            <span className="archive-entry-copy">
              <strong>{item.title || firstSentence(item.bodyMarkdown)}</strong>
              <small>{item.summary || firstSentence(item.bodyMarkdown)}</small>
            </span>
          </Link>
        )
      })}
    </div>
  )
}

export async function ArchivePage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams
  const month = parseMonth(filterValue(params.month))
  const articlesPage = pageOf(params.articlesPage)
  const articlesCategory = filterValue(params.articlesCategory)
  const articlesTag = filterValue(params.articlesTag)
  const query = {
    month,
    articlesPage,
    articlesCategory,
    articlesTag,
  }
  const [articles, months, categories, tags] = await Promise.all([
    contents({
      type: 'ARTICLE',
      page: articlesPage,
      pageSize: archivePageSize,
      sort: 'latest',
      category: articlesCategory,
      tag: articlesTag,
      month,
      monthMode: month ? 'exact' : undefined,
    }),
    contentMonths({ type: 'ARTICLE', category: articlesCategory, tag: articlesTag }).catch(
      () => [],
    ),
    names('categories', { type: 'ARTICLE' }).catch(() => []),
    names('tags', { type: 'ARTICLE' }).catch(() => []),
  ])
  const pageLink = (page: number) => archiveHref({ ...query, articlesPage: page })
  const origin: ReadingOrigin = { route: '/archive', query }

  const filterNotes: string[] = []
  if (month) filterNotes.push(formatShanghaiMonthLabel(month))
  if (articlesCategory) filterNotes.push(`分类 ${articlesCategory}`)
  if (articlesTag) filterNotes.push(`标签 #${articlesTag}`)
  const filtered = Boolean(month || articlesCategory || articlesTag)

  return (
    <PostsShell
      kicker="Archive Article"
      title="文章归档"
      basePath="/archive"
      months={months}
      categories={categories}
      tags={tags}
      activeMonth={month}
      activeCategory={articlesCategory}
      activeTag={articlesTag}
      swapKey={`${month ?? ''}|${articlesCategory ?? ''}|${articlesTag ?? ''}|${articlesPage}`}
      beforeToolbar={<ReadingReturnFocus />}
      toolbar={
        <>
          <nav className="archive-mobile-switch" aria-label="归档切换">
            <Link href="/archive" className="active" aria-current="page">
              文章归档
            </Link>
            <Link href="/archive/posts">帖子归档</Link>
          </nav>
          <div className="archive-toolbar">
            <span className="archive-count">共 {articles.total} 篇</span>
          </div>
        </>
      }
      filterNote={filterNotes.length > 0 ? `正在查看 ${filterNotes.join(' · ')}` : undefined}
      clearHref="/archive"
      clearLabel="查看全部文章 ×"
    >
      <ArchiveRows items={articles.items} filtered={filtered} origin={origin} />
      <Pagination
        label="文章分页"
        prefetch={false}
        prev={articlesPage > 1 ? pageLink(articlesPage - 1) : undefined}
        next={
          articlesPage * articles.pageSize < articles.total ? pageLink(articlesPage + 1) : undefined
        }
      />
    </PostsShell>
  )
}
