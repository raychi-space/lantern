'use client'

export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <main className="inner-page" role="alert">
      <h1>暂时无法读取内容</h1>
      <p>请稍后重试。</p>
      <button onClick={() => retry()}>重试</button>
    </main>
  )
}
