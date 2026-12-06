'use client'

import './globals.css'
import { ThemeInit } from '@/shared/ui/ThemeInit'

export default function GlobalError({
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <ThemeInit />
        <main className="inner-page" role="alert">
          <h1>网站暂时无法连接内容服务</h1>
          <p>请稍后重试。</p>
          <button onClick={() => retry()}>重试</button>
        </main>
      </body>
    </html>
  )
}
