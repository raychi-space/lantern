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
  tags,
  activeMonth,
  activeTag,
  sort,
  swapKey,
  toolbar,
  filterNote,
  clearHref,
  clearLabel = '查看全部帖子 ×',
  children,
}: {
  kicker: string
  title: string
  basePath: '/posts' | '/archive/posts'
  months: ContentMonth[]
  tags: string[]
  activeMonth?: string
  activeTag?: string
  sort?: string
  swapKey: string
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
            tags={tags}
            activeMonth={activeMonth}
            activeTag={activeTag}
            sort={sort}
          />
        </div>
      </main>
    </PageTransition>
  )
}
