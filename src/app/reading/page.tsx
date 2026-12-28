import type { Metadata } from 'next'
import { pageMetadata } from '@/features/contents'
import { Discovery, readingDiscovery } from '@/features/reading'
import { PageShell } from '@/shared/ui/PageShell'
import { EmptyState } from '@/shared/ui/EmptyState'
import { RetryLink } from '@/shared/ui/RetryLink'
import Link from 'next/link'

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
    discovery = null
  }
  if (discovery?.mode !== 'aihot') {
    return (
      <PageShell kicker="Reading" title="拾阅" className="discovery-page">
        <EmptyState role="alert" action={<RetryLink href={retryHref} />}>
          暂时无法加载拾阅。
        </EmptyState>
        {query.size > 0 && (
          <Link className="status-action" href="/reading">
            返回拾阅
          </Link>
        )}
      </PageShell>
    )
  }
  return (
    <PageShell kicker="Reading" title="拾阅" className="discovery-page">
      <Discovery
        data={discovery}
        retryHref={retryHref}
        cursor={typeof params.cursor === 'string' ? params.cursor : undefined}
      />
    </PageShell>
  )
}
