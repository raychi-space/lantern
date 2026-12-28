import { PageShell } from '@/shared/ui/PageShell'

export default function SearchLoading() {
  return (
    <PageShell kicker="Search" title="搜索" className="search-page">
      <p className="search-loading-status" role="status">
        正在搜索…
      </p>
    </PageShell>
  )
}
