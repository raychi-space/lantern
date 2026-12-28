import Link from 'next/link'
import type { ReactNode } from 'react'
import { ContentSwap } from '@/shared/ui/ContentSwap'
import { PageIntro } from '@/shared/ui/PageIntro'
import { PageTransition } from '@/shared/ui/PageTransition'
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
    <PageTransition>
      <main className="inner-page posts-page">
        <PageIntro kicker={kicker} title={title} />
        {beforeToolbar}
        {toolbar}
        {filterNote && clearHref && (
          <div className="post-active-tag">
            <span>{filterNote}</span>
            <Link href={clearHref}>{clearLabel}</Link>
          </div>
        )}
        <div className="posts-layout">
          <div className="posts-main">
            <ContentSwap swapKey={swapKey}>{children}</ContentSwap>
          </div>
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
        </div>
      </main>
    </PageTransition>
  )
}
