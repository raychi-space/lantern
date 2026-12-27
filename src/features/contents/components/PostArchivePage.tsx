import Link from 'next/link'
import { contentMonths, contents, names } from '../api'
import { PostTimeline } from './PostTimeline'
import { PostsSidebar } from './PostsSidebar'
import { PageTransition } from '@/shared/ui/PageTransition'
import { PageIntro } from '@/shared/ui/PageIntro'
import { ChipLink } from '@/shared/ui/Chip'
import { EmptyState } from '@/shared/ui/EmptyState'
import { Pagination } from '@/shared/ui/Pagination'
import { formatShanghaiMonthLabel } from '@/shared/lib/date'

type Params = {
  sort?: string
  page?: string
  month?: string
  tag?: string
}

const MONTH_RE = /^\d{4}-(?:0[1-9]|1[0-2])$/
const PAGE_SIZE = 50

const sortOptions = [
  { id: 'latest', label: '最新优先' },
  { id: 'oldest', label: '最早优先' },
] as const

function archivePostsHref(params: { sort?: string; page?: number; month?: string; tag?: string }) {
  const query = new URLSearchParams()
  if (params.sort && params.sort !== 'latest') query.set('sort', params.sort)
  if (params.month) query.set('month', params.month)
  if (params.tag) query.set('tag', params.tag)
  if (params.page && params.page > 1) query.set('page', String(params.page))
  const qs = query.toString()
  return qs ? `/archive/posts?${qs}` : '/archive/posts'
}

export async function PostArchivePage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams
  const sort = params.sort === 'oldest' ? 'oldest' : 'latest'
  const parsedPage = Number(params.page ?? '1')
  const page =
    Number.isInteger(parsedPage) && parsedPage > 0 && parsedPage <= 1000000 ? parsedPage : 1
  const month = params.month && MONTH_RE.test(params.month) ? params.month : undefined
  const tag = params.tag?.trim() || undefined

  const [posts, months, tags] = await Promise.all([
    contents({
      type: 'POST',
      page,
      pageSize: PAGE_SIZE,
      sort,
      month,
      monthMode: month ? 'exact' : undefined,
      tag,
    }),
    contentMonths({ type: 'POST', tag }).catch(() => []),
    names('tags').catch(() => []),
  ])

  const filterNotes: string[] = []
  if (month) filterNotes.push(formatShanghaiMonthLabel(month))
  if (tag) filterNotes.push(`标签 #${tag}`)

  return (
    <PageTransition>
      <main className="inner-page posts-page">
        <PageIntro kicker="ARCHIVE · POSTS" title="帖子归档" />
        <div className="archive-posts-toolbar">
          <span className="archive-posts-count">共 {posts.total} 条</span>
          <nav className="archive-sort" aria-label="帖子排序方式">
            {sortOptions.map((option) => (
              <ChipLink
                key={option.id}
                href={archivePostsHref({ sort: option.id, month, tag })}
                active={sort === option.id}
                prefetch={false}
              >
                {option.label}
              </ChipLink>
            ))}
          </nav>
        </div>

        {filterNotes.length > 0 && (
          <div className="post-active-tag">
            <span>正在查看 {filterNotes.join(' · ')}</span>
            <Link href={archivePostsHref({ sort })}>查看全部帖子 ×</Link>
          </div>
        )}

        <div className="posts-layout">
          <div className="posts-main">
            {posts.items.length ? (
              <>
                <PostTimeline items={posts.items} tagBasePath="/archive/posts" activeTag={tag} />
                <Pagination
                  label="帖子归档分页"
                  prefetch={false}
                  prev={
                    page > 1 ? archivePostsHref({ sort, month, tag, page: page - 1 }) : undefined
                  }
                  next={
                    page * posts.pageSize < posts.total
                      ? archivePostsHref({ sort, month, tag, page: page + 1 })
                      : undefined
                  }
                />
              </>
            ) : (
              <EmptyState inline>当前条件下暂无帖子。</EmptyState>
            )}
          </div>
          <PostsSidebar
            basePath="/archive/posts"
            months={months}
            tags={tags}
            activeMonth={month}
            activeTag={tag}
            sort={sort}
          />
        </div>
      </main>
    </PageTransition>
  )
}
