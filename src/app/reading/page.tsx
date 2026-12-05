import type { Metadata } from 'next'
import { pageMetadata } from '@/features/contents'
import { Discovery, readingDiscovery, readingShelf } from '@/features/reading'
import { ReadingCards } from './ReadingCards'
import { PageTransition } from '@/shared/ui/PageTransition'
import { EmptyState } from '@/shared/ui/EmptyState'
import { RetryLink } from '@/shared/ui/RetryLink'
import Link from 'next/link'
import { PageIntro } from '@/shared/ui/PageIntro'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata('拾阅', '/reading', '汇集多方消息，整理值得关注的动态。')
}

export default async function ReadingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = await searchParams
  const query = new URLSearchParams()
  for (const key of ['view', 'period', 'key', 'cursor']) {
    const value = params[key]
    if (value !== undefined) query.set(key, typeof value === 'string' ? value : 'invalid')
  }
  const retryHref = query.size ? '/reading?' + query : '/reading'
  let discovery
  try {
    discovery = await readingDiscovery(query)
  } catch {
    return (
      <PageTransition>
        <main className="inner-page discovery-page">
          <PageIntro kicker="READING" title="拾阅" />
          <EmptyState role="alert" action={<RetryLink href={retryHref} />}>
            暂时无法加载拾阅。
          </EmptyState>
          {query.size > 0 && (
            <Link className="status-action" href="/reading">
              返回拾阅
            </Link>
          )}
        </main>
      </PageTransition>
    )
  }
  if (discovery?.mode === 'aihot')
    return (
      <PageTransition>
        <main className="inner-page discovery-page">
          <PageIntro kicker="READING" title="拾阅" />
          <Discovery data={discovery} retryHref={retryHref} />
        </main>
      </PageTransition>
    )
  const shelf = await readingShelf()
  return (
    <PageTransition>
      <main className="inner-page">
        <PageIntro kicker="READING" title="拾阅">
          <p>从持续关注的优秀博客中，拾取最近 {shelf.displayDays} 天值得读的文章。</p>
        </PageIntro>
        <ReadingCards sources={shelf.sources} displayDays={shelf.displayDays} />
      </main>
    </PageTransition>
  )
}
