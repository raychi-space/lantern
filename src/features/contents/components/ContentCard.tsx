import type { PublicContent } from '../types'
import Link from 'next/link'
import { contentPath, firstSentence, typeNames } from '../api'
import { contentHrefWithOrigin, resultAnchorId, type ReadingOrigin } from '../reading-origin'
import { GeneratedArticleCover } from './GeneratedArticleCover'

const date = (value: string) =>
  new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value))

export function ContentCard({
  item,
  featured = false,
  origin,
}: {
  item: PublicContent
  featured?: boolean
  origin?: ReadingOrigin
}) {
  const path = contentPath(item)
  const summary = item.summary || firstSentence(item.bodyMarkdown)
  // Only articles return to a list entry; posts keep their own timeline link.
  const anchor = item.type === 'ARTICLE' ? resultAnchorId(item.id) : undefined
  const href = origin && anchor ? contentHrefWithOrigin(path, { ...origin, anchor }) : path
  return (
    <Link
      className={`article-row${featured ? ' article-row-featured' : ''}`}
      href={href}
      id={anchor}
      transitionTypes={['nav-forward']}
    >
      {featured && (
        <span className="article-cover" aria-hidden="true">
          {item.coverUrl ? (
            <img src={item.coverUrl} alt="" />
          ) : (
            <GeneratedArticleCover item={item} />
          )}
        </span>
      )}
      <div className="article-row-copy">
        <h3>{item.title}</h3>
        <div className="article-row-meta">
          <span>{item.category || typeNames[item.type]}</span>
          <time dateTime={item.publishedAt}>{date(item.publishedAt)}</time>
        </div>
        {summary && <p>{summary}</p>}
      </div>
    </Link>
  )
}
