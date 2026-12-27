import Link from 'next/link'
import { formatShanghaiSlashDate } from '@/shared/lib/date'
import { contentPath, contents, firstSentence, names } from '../api'
import { archiveHref, filterValue } from '../archive-query'
import { contentHrefWithOrigin, resultAnchorId, type ReadingOrigin } from '../reading-origin'
import type { PublicContent } from '../types'
import { ArchiveFilters } from './ArchiveFilters'
import { ReadingReturnFocus } from './ReadingReturnFocus'
import { ContentSwap } from '@/shared/ui/ContentSwap'
import { PageTransition } from '@/shared/ui/PageTransition'
import { PageIntro } from '@/shared/ui/PageIntro'
import { Pagination } from '@/shared/ui/Pagination'
import { ChipLink } from '@/shared/ui/Chip'
import { EmptyState } from '@/shared/ui/EmptyState'

type Params = {
  articlesSort?: string
  articlesPage?: string
  articlesCategory?: string | string[]
  articlesTag?: string | string[]
}

const sortOptions = [
  { id: 'latest', label: '最新优先' },
  { id: 'oldest', label: '最早优先' },
  { id: 'title', label: '按标题' },
] as const
type SortId = (typeof sortOptions)[number]['id']
const sortId = (value?: string): SortId =>
  value === 'oldest' || value === 'title' ? value : 'latest'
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
  const articlesSort = sortId(params.articlesSort)
  const articlesPage = pageOf(params.articlesPage)
  const articlesCategory = filterValue(params.articlesCategory)
  const articlesTag = filterValue(params.articlesTag)
  const query = {
    articlesSort,
    postsSort: 'latest' as const,
    articlesPage,
    postsPage: 1,
    articlesCategory,
    articlesTag,
  }
  const [articles, categories, tags] = await Promise.all([
    contents({
      type: 'ARTICLE',
      page: articlesPage,
      pageSize: archivePageSize,
      sort: articlesSort,
      category: articlesCategory,
      tag: articlesTag,
    }),
    names('categories').catch(() => null),
    names('tags', { type: 'ARTICLE' }).catch(() => null),
  ])
  const sortLink = (next: SortId) => archiveHref({ ...query, articlesSort: next, articlesPage: 1 })
  const pageLink = (page: number) => archiveHref({ ...query, articlesPage: page })
  const origin: ReadingOrigin = { route: '/archive', query }

  return (
    <PageTransition>
      <main className="inner-page archive-page">
        <PageIntro kicker="Archive Article" title="文章归档" />
        <ReadingReturnFocus />
        <nav className="archive-mobile-switch" aria-label="归档切换">
          <Link href="/archive" className="active" aria-current="page">
            文章归档
          </Link>
          <Link href="/archive/posts">帖子归档</Link>
        </nav>
        <div className="archive-single">
          <section className="archive-col" id="articles" aria-label="文章归档">
            <div className="archive-toolbar">
              <span className="archive-count">共 {articles.total} 篇</span>
              <nav className="archive-sort archive-article-controls" aria-label="文章排序和筛选">
                {sortOptions.map((option) => (
                  <ChipLink
                    key={option.id}
                    href={sortLink(option.id)}
                    active={articlesSort === option.id}
                    prefetch={false}
                  >
                    {option.label}
                  </ChipLink>
                ))}
                <ArchiveFilters
                  query={query}
                  options={{ articlesCategory: categories, articlesTag: tags }}
                />
              </nav>
            </div>
            <ContentSwap
              swapKey={`${articlesSort}|${articlesCategory ?? ''}|${articlesTag ?? ''}|${articlesPage}`}
            >
              <ArchiveRows
                items={articles.items}
                filtered={Boolean(articlesCategory || articlesTag)}
                origin={origin}
              />
              <Pagination
                label="文章分页"
                prefetch={false}
                prev={articlesPage > 1 ? pageLink(articlesPage - 1) : undefined}
                next={
                  articlesPage * articles.pageSize < articles.total
                    ? pageLink(articlesPage + 1)
                    : undefined
                }
              />
            </ContentSwap>
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
