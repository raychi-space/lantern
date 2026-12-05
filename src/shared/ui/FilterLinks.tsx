import Link from 'next/link'

type Filter = { label: string; href: string; current: boolean }

export function FilterLinks({ label, items }: { label: string; items: Filter[] }) {
  return (
    <nav className="filter-links" aria-label={label}>
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.current ? 'page' : undefined}>
          {item.label}
        </Link>
      ))}
    </nav>
  )
}
