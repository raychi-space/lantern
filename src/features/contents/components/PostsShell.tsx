import Link from 'next/link'
import type { ReactNode } from 'react'
import { ContentSwap } from '@/shared/ui/ContentSwap'
import { PageShell } from '@/shared/ui/PageShell'
import type { ContentMonth } from '../types'
import { PostsSidebar } from './PostsSidebar'

export function PostsShell({
  kicker,
  title,
  basePath,
  months,
  categories,
  tags,
  activeMonth,
  activeCategory,
  activeTag,
  sidebarAriaLabel,
  swapKey,
  beforeToolbar,
  toolbar,
  filterNote,
  clearHref,
  clearLabel = '查看全部帖子 ×',
  children,
}: {
  kicker: string
  title: string
  basePath: '/posts' | '/archive/posts' | '/archive'
  months: ContentMonth[]
  categories?: string[]
  tags: string[]
  activeMonth?: string
  activeCategory?: string
  activeTag?: string
  sidebarAriaLabel?: string
  swapKey: string
  beforeToolbar?: ReactNode
  toolbar?: ReactNode
  filterNote?: string
  clearHref?: string
  clearLabel?: string
  children: ReactNode
}) {
  return (
    <PageShell
      kicker={kicker}
      title={title}
      beforeMain={
        <>
          {beforeToolbar}
          {toolbar}
          {filterNote && clearHref && (
            <div className="post-active-tag">
              <span>{filterNote}</span>
              <Link href={clearHref}>{clearLabel}</Link>
            </div>
          )}
        </>
      }
      sidebar={
        <PostsSidebar
          basePath={basePath}
          months={months}
          categories={categories}
          tags={tags}
          activeMonth={activeMonth}
          activeCategory={activeCategory}
          activeTag={activeTag}
          ariaLabel={sidebarAriaLabel}
        />
      }
    >
      <ContentSwap swapKey={swapKey}>{children}</ContentSwap>
    </PageShell>
  )
}
