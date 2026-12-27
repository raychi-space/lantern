import type { PublicContent } from '../types'
import { formatShanghaiDateTime } from '@/shared/lib/date'
import { PostBody } from './PostBody'

export function PostTimeline({
  items,
  tagBasePath = '/posts',
  activeTag,
}: {
  items: PublicContent[]
  tagBasePath?: string
  activeTag?: string
}) {
  return (
    <div className="timeline timeline-continuous">
      {items.map((item) => (
        <article className="timeline-entry timeline-entry-continuous" key={item.id}>
          <time dateTime={item.publishedAt} className="timeline-meta-time">
            {formatShanghaiDateTime(item.publishedAt)}
          </time>
          <div className="timeline-content">
            {item.title && <h3 className="post-inline-title">{item.title}</h3>}
            <PostBody
              markdown={item.bodyMarkdown}
              tagBasePath={tagBasePath}
              activeTag={activeTag}
            />
          </div>
        </article>
      ))}
    </div>
  )
}
