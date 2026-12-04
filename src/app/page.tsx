import Link from 'next/link'
import { HomePage, contents, pageMetadata, siteSettings } from '@/features/contents'
import { homeHighlights } from '@/features/reading'

export async function generateMetadata() {
  return pageMetadata(undefined, '/')
}

export default async function Page() {
  const [settings, writing, posts, highlights] = await Promise.all([
    siteSettings(),
    contents({ type: 'ARTICLE', pageSize: 12 }),
    contents({ type: 'POST', pageSize: 8 }),
    homeHighlights(),
  ])
  return (
    <HomePage
      settings={settings}
      writing={writing.items}
      posts={posts.items}
      readingCount={highlights.items.length}
      reading={
        highlights.items.length > 0 && (
          <section className="home-reading" aria-labelledby="home-reading-title">
            <div className="home-list-heading home-section-title">
              <h2 id="home-reading-title">{highlights.title}</h2>
              <Link href="/reading" transitionTypes={['nav-forward']}>
                全部拾阅
              </Link>
            </div>
            {highlights.items.map((item) => (
              <Link
                className="article-row home-reading-row"
                href={item.href}
                key={item.href}
                transitionTypes={['nav-forward']}
              >
                <span>{item.title}</span>
                {item.source && <small>{item.source}</small>}
              </Link>
            ))}
          </section>
        )
      }
    />
  )
}
