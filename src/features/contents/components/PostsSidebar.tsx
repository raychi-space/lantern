import Link from 'next/link'
import { formatShanghaiMonthLabel } from '@/shared/lib/date'
import { buildPostsHref } from '../post-query'
import type { ContentMonth } from '../types'

export function PostsSidebar({
  basePath,
  months,
  tags,
  activeMonth,
  activeTag,
  sort,
}: {
  basePath: '/posts' | '/archive/posts'
  months: ContentMonth[]
  tags: string[]
  activeMonth?: string
  activeTag?: string
  sort?: string
}) {
  return (
    <aside className="posts-sidebar" aria-label="帖子月份与标签导航">
      {months.length > 0 && (
        <section className="posts-sidebar-group" aria-labelledby="posts-sidebar-months-title">
          <h2 id="posts-sidebar-months-title" className="posts-sidebar-heading">
            Archives
          </h2>
          <ul className="posts-sidebar-list">
            {months.map((item) => {
              const active = activeMonth === item.month
              return (
                <li key={item.month}>
                  <Link
                    href={buildPostsHref(basePath, {
                      month: active ? undefined : item.month,
                      tag: activeTag,
                      sort,
                    })}
                    className="posts-sidebar-link"
                    data-active={active ? 'true' : undefined}
                    aria-current={active ? 'true' : undefined}
                  >
                    <span>{formatShanghaiMonthLabel(item.month)}</span>
                    <span className="posts-sidebar-count">{item.count}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {months.length > 0 && tags.length > 0 && <div className="posts-sidebar-divider" />}

      {tags.length > 0 && (
        <section className="posts-sidebar-group" aria-labelledby="posts-sidebar-tags-title">
          <h2 id="posts-sidebar-tags-title" className="posts-sidebar-heading">
            标签
          </h2>
          <ul className="posts-sidebar-list">
            {tags.map((tag) => {
              const active = activeTag === tag
              return (
                <li key={tag}>
                  <Link
                    href={buildPostsHref(basePath, {
                      month: activeMonth,
                      tag: active ? undefined : tag,
                      sort,
                    })}
                    className="posts-sidebar-link"
                    data-active={active ? 'true' : undefined}
                    aria-current={active ? 'true' : undefined}
                  >
                    <span>#{tag}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </aside>
  )
}
