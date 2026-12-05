import Link from 'next/link'

export function Pagination({
  prev,
  next,
  prefetch,
  label = '分页',
  prevLabel = '← 上一页',
  nextLabel = '下一页 →',
}: {
  prev?: string
  next?: string
  prefetch?: boolean
  label?: string
  prevLabel?: string
  nextLabel?: string
}) {
  if (!prev && !next) return null
  return (
    <nav className="pagination" aria-label={label}>
      {prev && (
        <Link href={prev} prefetch={prefetch} transitionTypes={['nav-back']}>
          {prevLabel}
        </Link>
      )}
      {next && (
        <Link href={next} prefetch={prefetch} transitionTypes={['nav-forward']}>
          {nextLabel}
        </Link>
      )}
    </nav>
  )
}
