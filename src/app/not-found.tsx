import Link from 'next/link'
import { PageTransition } from '@/shared/ui/PageTransition'
import { BrandMark } from '@/shared/ui/BrandMark'

export default function NotFound() {
  return (
    <PageTransition>
      <main className="not-found">
        <BrandMark />
        <h1>找不到这个页面</h1>
        <p>页面可能已撤回，或地址有误。</p>
        <Link className="button-link" href="/" transitionTypes={['nav-back']}>
          回到首页
        </Link>
      </main>
    </PageTransition>
  )
}
