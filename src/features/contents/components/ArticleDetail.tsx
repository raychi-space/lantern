import Link from 'next/link'
import { archiveHref } from '../archive-query'
import Markdown from 'react-markdown'
import { PageTransition } from '@/shared/ui/PageTransition'
import { BrandMark } from '@/shared/ui/BrandMark'
import type { PublicContent, RelatedArticle } from '../types'
import type { ReactNode } from 'react'
import { readingReturnHref, readingReturnLabel, type ReadingOrigin } from '../reading-origin'
import { ReadingOutline } from './ReadingOutline'
import { readingOutline, remarkReadingHeadings } from '../reading-outline'
import { articleRemarkPlugins, articleRehypePlugins } from '../article-markdown'
import { RelatedArticles } from './RelatedArticles'

export function ArticleDetail({
  item,
  related,
  origin,
  footer,
}: {
  item: PublicContent
  related: RelatedArticle[]
  origin?: ReadingOrigin | null
  footer?: ReactNode
}) {
  const markdown = item.bodyMarkdown ?? ''
  const outline = readingOutline(markdown)
  const returnHref = readingReturnHref(origin)
  const returnLabel = readingReturnLabel(origin)
  return (
    <PageTransition>
      <main className="article-page">
        <header className="article-heading">
          <Link
            href={returnHref}
            className="back-link article-return article-return-top"
            prefetch={false}
            transitionTypes={['nav-back']}
          >
            {returnLabel}
          </Link>
          <h1>{item.title}</h1>
          {item.summary && <p className="article-summary">{item.summary}</p>}
          <div className="article-meta">
            <time dateTime={item.publishedAt}>
              {new Intl.DateTimeFormat('zh-CN', {
                timeZone: 'Asia/Shanghai',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              }).format(new Date(item.publishedAt))}
            </time>
            {item.category && (
              <Link href={archiveHref({ articlesCategory: item.category })} prefetch={false}>
                {item.category}
              </Link>
            )}
            {item.tags.map((tag) => (
              <Link href={archiveHref({ articlesTag: tag })} prefetch={false} key={tag}>
                #{tag}
              </Link>
            ))}
          </div>
        </header>
        <div
          className={`article-reading-layout${outline.headings.length >= 2 ? ' has-outline' : ''}`}
        >
          <ReadingOutline {...outline} />
          <div className="article-reading-content">
            <article className="prose">
              <Markdown
                remarkPlugins={[...articleRemarkPlugins, remarkReadingHeadings]}
                rehypePlugins={articleRehypePlugins}
              >
                {markdown}
              </Markdown>
            </article>
            <div className="article-end">
              <BrandMark />
              <p>感谢读到这里。</p>
              <Link
                href={returnHref}
                className="article-return"
                prefetch={false}
                transitionTypes={['nav-back']}
              >
                {returnLabel}
              </Link>
            </div>
            <RelatedArticles items={related} />
            {footer}
          </div>
        </div>
      </main>
    </PageTransition>
  )
}
