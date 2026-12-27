import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'
import Link from 'next/link'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { splitInlinePostTags } from '../post-tags'

function renderTextSegment(text: string, highlightText?: (text: string) => ReactNode): ReactNode {
  return highlightText ? highlightText(text) : text
}

function renderInlineHashtags(
  children: ReactNode,
  tagBasePath: string,
  activeTag?: string,
  highlightText?: (text: string) => ReactNode,
): ReactNode {
  return Children.map(children, (child, index) => {
    if (typeof child === 'string') {
      if (!child.includes('#')) return renderTextSegment(child, highlightText)
      return splitInlinePostTags(child).map((part, partIndex) =>
        part.type === 'tag' ? (
          <Link
            key={`${index}-${partIndex}-${part.tag}`}
            href={`${tagBasePath}?tag=${encodeURIComponent(part.tag)}`}
            className="inline-hashtag"
            data-active={activeTag === part.tag ? 'true' : undefined}
          >
            #{part.tag}
          </Link>
        ) : (
          <span key={`${index}-${partIndex}-text`}>
            {renderTextSegment(part.value, highlightText)}
          </span>
        ),
      )
    }
    if (isValidElement(child)) {
      const element = child as ReactElement<{ children?: ReactNode }>
      const tagName = typeof element.type === 'string' ? element.type : ''
      // Do not rewrite hashtags inside code, pre, links, or headings.
      if (tagName === 'code' || tagName === 'pre' || tagName === 'a' || /^h[1-6]$/.test(tagName)) {
        return child
      }
      if (element.props?.children !== undefined) {
        return cloneElement(element, {
          children: renderInlineHashtags(
            element.props.children,
            tagBasePath,
            activeTag,
            highlightText,
          ),
        })
      }
    }
    return child
  })
}

export function PostBody({
  markdown,
  tagBasePath = '/posts',
  activeTag,
  highlightText,
}: {
  markdown: string | null
  tagBasePath?: string
  activeTag?: string
  highlightText?: (text: string) => ReactNode
}) {
  return (
    <div className="post-body">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          img: () => null,
          p: ({ children }) => (
            <p>{renderInlineHashtags(children, tagBasePath, activeTag, highlightText)}</p>
          ),
          li: ({ children }) => (
            <li>{renderInlineHashtags(children, tagBasePath, activeTag, highlightText)}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote>
              {renderInlineHashtags(children, tagBasePath, activeTag, highlightText)}
            </blockquote>
          ),
          td: ({ children }) => (
            <td>{renderInlineHashtags(children, tagBasePath, activeTag, highlightText)}</td>
          ),
          th: ({ children }) => (
            <th>{renderInlineHashtags(children, tagBasePath, activeTag, highlightText)}</th>
          ),
        }}
      >
        {markdown ?? ''}
      </Markdown>
    </div>
  )
}
