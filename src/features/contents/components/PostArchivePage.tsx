import Link from 'next/link'
import { contentMonths, contents, names } from '../api'
import { buildPostsHref, parseMonth } from '../post-query'
import { PostTimeline } from './PostTimeline'
import { PostsShell } from './PostsShell'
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

const PAGE_SIZE = 50

const sortOptions = [
  { id: 'latest', label: '最新优先' },
  { id: 'oldest', label: '最早优先' },
] as const

export async function PostArchivePage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams
  const sort = params.sort === 'oldest' ? 'oldest' : 'latest'
  const parsedPage = Number(params.page ?? '1')
  const page =
    Number.isInteger(parsedPage) && parsedPage > 0 && parsedPage <= 1000000 ? parsedPage : 1
  const month = parseMonth(params.month)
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
    names('tags', { type: 'POST' }).catch(() => []),
  ])

  const filterNotes: string[] = []
  if (month) filterNotes.push(formatShanghaiMonthLabel(month))
  if (tag) filterNotes.push(`标签 #${tag}`)
  const filtered = Boolean(month || tag)

  return (
    <PostsShell
      kicker="Archive Post"
      title="帖子归档"
      basePath="/archive/posts"
      months={months}
      tags={tags}
      activeMonth={month}
      activeTag={tag}
      sort={sort}
      swapKey={`${sort}|${month ?? ''}|${tag ?? ''}|${page}`}
      toolbar={
        <>
          <nav className="archive-mobile-switch" aria-label="归档切换">
            <Link href="/archive">文章归档</Link>
            <Link href="/archive/posts" className="active" aria-current="page">
              帖子归档
            </Link>
          </nav>
          <div className="archive-toolbar">
            <span className="archive-count">共 {posts.total} 条</span>
            <nav className="archive-sort" aria-label="帖子排序方式">
              {sortOptions.map((option) => (
                <ChipLink
                  key={option.id}
                  href={buildPostsHref('/archive/posts', { sort: option.id, month, tag })}
                  active={sort === option.id}
                  prefetch={false}
                >
                  {option.label}
                </ChipLink>
              ))}
            </nav>
          </div>
        </>
      }
      filterNote={filterNotes.length > 0 ? `正在查看 ${filterNotes.join(' · ')}` : undefined}
      clearHref={buildPostsHref('/archive/posts', { sort })}
    >
      {posts.items.length ? (
        <>
          <PostTimeline items={posts.items} tagBasePath="/archive/posts" activeTag={tag} />
          <Pagination
            label="帖子归档分页"
            prefetch={false}
            prev={
              page > 1
                ? buildPostsHref('/archive/posts', { sort, month, tag, page: page - 1 })
                : undefined
            }
            next={
              page * posts.pageSize < posts.total
                ? buildPostsHref('/archive/posts', { sort, month, tag, page: page + 1 })
                : undefined
            }
          />
        </>
      ) : (
        <EmptyState inline={filtered}>
          {filtered ? '当前条件下暂无帖子。' : '这里还没有已发布帖子。'}
        </EmptyState>
      )}
    </PostsShell>
  )
}
