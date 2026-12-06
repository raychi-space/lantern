import Link from 'next/link'
import { PageTransition } from '@/shared/ui/PageTransition'
import { pageMetadata } from '@/features/contents'
import { PageIntro } from '@/shared/ui/PageIntro'

export async function generateMetadata() {
  return pageMetadata('更多', '/more', '个人空间的更多内容与入口。')
}

export default function MorePage() {
  return (
    <PageTransition>
      <main className="inner-page">
        <PageIntro kicker="MORE" title="更多" />
        <nav className="more-links" aria-label="更多入口">
          <Link href="/archive">回顾</Link>
          <a href={`${process.env.RAYCHI_BASE_PATH ?? ''}/feed.xml`}>订阅 RSS</a>
        </nav>
      </main>
    </PageTransition>
  )
}
