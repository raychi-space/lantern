import Link from 'next/link'
import { formatShanghaiMonthLabel } from '@/shared/lib/date'
import { archiveHref } from '../archive-query'
import { buildPostsHref } from '../post-query'
import type { ContentMonth } from '../types'

export function PostsSidebar({
  basePath,
  months,
  categories = [],
  tags,
  activeMonth,
  activeCategory,
  activeTag,
  ariaLabel,
}: {
  basePath: '/posts' | '/archive/posts' | '/archive'
  months: ContentMonth[]
  categories?: string[]
  tags: string[]
  activeMonth?: string
  activeCategory?: string
  activeTag?: string
  ariaLabel?: string
}) {
  const hasMonths = months.length > 0
  const hasCategories = categories.length > 0
  const hasTags = tags.length > 0

  function itemHref(next: { month?: string; category?: string; tag?: string }): string {
    if (basePath === '/archive') {
      return archiveHref({
        month: next.month,
        articlesCategory: next.category,
        articlesTag: next.tag,
      })
    }
    return buildPostsHref(basePath, { month: next.month, tag: next.tag })
  }

  return (
    <aside
      className="posts-sidebar"
      aria-label={
        ariaLabel ?? (basePath === '/archive' ? '文章月份、分类与标签导航' : '帖子月份与标签导航')
      }
    >
      {hasMonths && (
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
                    href={itemHref({
                      month: active ? undefined : item.month,
                      category: activeCategory,
                      tag: activeTag,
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

      {hasMonths && hasCategories && <div className="posts-sidebar-divider" />}

      {hasCategories && (
        <section className="posts-sidebar-group" aria-labelledby="posts-sidebar-categories-title">
          <h2 id="posts-sidebar-categories-title" className="posts-sidebar-heading">
            分类
          </h2>
          <ul className="posts-sidebar-list">
            {categories.map((category) => {
              const active = activeCategory === category
              return (
                <li key={category}>
                  <Link
                    href={itemHref({
                      month: activeMonth,
                      category: active ? undefined : category,
                      tag: activeTag,
                    })}
                    className="posts-sidebar-link"
                    data-active={active ? 'true' : undefined}
                    aria-current={active ? 'true' : undefined}
                  >
                    <span>{category}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {hasTags && (hasMonths || hasCategories) && <div className="posts-sidebar-divider" />}

      {hasTags && (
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
                    href={itemHref({
                      month: activeMonth,
                      category: activeCategory,
                      tag: active ? undefined : tag,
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
