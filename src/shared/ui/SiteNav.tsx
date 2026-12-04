'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import type { SiteLink } from '@/shared/types/navigation'

const primaryPaths = ['/', '/writing', '/archive', '/reading', '/more']

function WritingNavItem({
  children,
  postsCurrent,
  ...articleProps
}: ComponentProps<typeof Link> & { postsCurrent: boolean }) {
  const [open, setOpen] = useState(false)
  const group = useRef<HTMLSpanElement>(null)
  const article = useRef<HTMLAnchorElement>(null)
  const posts = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!open) return
    function dismiss(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (document.activeElement === posts.current) article.current?.focus()
      setOpen(false)
    }
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !group.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', outside)
    }
  }, [open])

  return (
    <span
      ref={group}
      className="writing-nav"
      data-open={open || undefined}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') setOpen(true)
      }}
      onPointerLeave={() => {
        if (document.activeElement !== posts.current && !article.current?.matches(':focus-visible'))
          setOpen(false)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <Link
        {...articleProps}
        ref={article}
        aria-expanded={open}
        aria-controls="writing-subnav"
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) setOpen(true)
        }}
        onClick={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown') return
          event.preventDefault()
          setOpen(true)
          requestAnimationFrame(() => posts.current?.focus())
        }}
      >
        {children}
      </Link>
      <span id="writing-subnav" className="writing-nav-panel" inert={!open}>
        <Link
          ref={posts}
          href="/posts"
          aria-current={postsCurrent ? 'page' : undefined}
          transitionTypes={postsCurrent ? undefined : ['nav-forward']}
          onClick={() => setOpen(false)}
        >
          帖子
        </Link>
      </span>
    </span>
  )
}

export function SiteNav({ configuredLinks }: { configuredLinks: SiteLink[] }) {
  const pathname = usePathname()
  const links = primaryPaths.flatMap((path) => {
    const configured = configuredLinks.find((link) => link.href === path)
    return configured
      ? [configured]
      : path === '/reading'
        ? [{ label: '拾阅', href: '/reading' }]
        : []
  })
  const currentIndex = primaryPaths.findIndex((path) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path),
  )
  return (
    <nav className="main-nav" aria-label="主导航">
      {links.map((link) => {
        const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
        const targetIndex = primaryPaths.indexOf(link.href)
        const direction =
          active || currentIndex === -1
            ? undefined
            : targetIndex < currentIndex
              ? ['nav-back']
              : ['nav-forward']
        const linkProps = {
          href: link.href,
          'aria-current': active ? ('page' as const) : undefined,
          transitionTypes: direction,
          className: active ? 'active' : undefined,
        }
        if (link.href === '/writing') {
          return (
            <WritingNavItem
              key={`writing-nav-${pathname}`}
              {...linkProps}
              postsCurrent={pathname === '/posts' || pathname.startsWith('/posts/')}
            >
              {link.label}
            </WritingNavItem>
          )
        }
        return (
          <Link key={link.href} {...linkProps}>
            {link.label}
          </Link>
        )
      })}
      <Link
        href="/search"
        aria-label="搜索文章和帖子"
        aria-current={pathname === '/search' ? 'page' : undefined}
        className={pathname === '/search' ? 'active' : undefined}
        transitionTypes={pathname === '/search' ? undefined : ['nav-forward']}
      >
        搜索
      </Link>
    </nav>
  )
}
