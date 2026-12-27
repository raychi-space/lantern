import { PageIntro } from '@/shared/ui/PageIntro'

export default function Loading() {
  return (
    <main className="inner-page search-page">
      <PageIntro kicker="Search" title="搜索" />
      <p className="search-loading-status" role="status">
        正在搜索…
      </p>
    </main>
  )
}
