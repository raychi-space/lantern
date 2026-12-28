'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import type { SiteLink } from '@/shared/types/navigation'

const primaryPaths = ['/', '/writing', '/reading', '/archive']

type DropdownItem = {
  href: string
  label: string
  current: boolean
}

function DropdownNavItem({
  children,
  items,
  subId,
  pathname,
  ...parentProps
}: ComponentProps<typeof Link> & {
  items: DropdownItem[]
  subId: string
  pathname: string
}) {
  const [open, setOpen] = useState(false)
  const group = useRef<HTMLSpanElement>(null)
  const parent = useRef<HTMLAnchorElement>(null)
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([])

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function dismiss(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (group.current?.contains(document.activeElement)) parent.current?.focus()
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
        if (!group.current?.contains(document.activeElement)) setOpen(false)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <Link
        {...parentProps}
        ref={parent}
        aria-expanded={open}
        aria-controls={subId}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) setOpen(true)
        }}
        onClick={() => setOpen(false)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
            requestAnimationFrame(() => itemRefs.current[0]?.focus())
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setOpen(true)
            requestAnimationFrame(() => itemRefs.current[items.length - 1]?.focus())
          }
        }}
      >
        {children}
      </Link>
      <span id={subId} className="writing-nav-panel" inert={!open}>
        {items.map((item, index) => (
          <Link
            key={item.href}
            ref={(el) => {
              itemRefs.current[index] = el
            }}
            href={item.href}
            aria-current={item.current ? 'page' : undefined}
            transitionTypes={item.current ? undefined : ['nav-forward']}
            onClick={() => setOpen(false)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault()
                itemRefs.current[(index + 1) % items.length]?.focus()
              } else if (event.key === 'ArrowUp') {
                event.preventDefault()
                itemRefs.current[(index - 1 + items.length) % items.length]?.focus()
              }
            }}
          >
            {item.label}
          </Link>
        ))}
      </span>
    </span>
  )
}

export function SiteNav({ configuredLinks }: { configuredLinks: SiteLink[] }) {
  const pathname = usePathname()
  const links = primaryPaths.flatMap((path) => {
    const configured = configuredLinks.find((link) => link.href === path)
    if (configured) {
      const label =
        configured.href === '/archive' && configured.label === '回顾'
          ? '归档'
          : configured.href === '/reading' && configured.label === '拾阅'
            ? '精选'
            : configured.label
      return [{ ...configured, label }]
    }
    return path === '/reading' ? [{ label: '精选', href: '/reading' }] : []
  })
  const currentIndex = primaryPaths.findIndex((path) =>
    path === '/'
      ? pathname === '/'
      : path === '/writing'
        ? pathname.startsWith('/writing') || pathname === '/posts' || pathname.startsWith('/posts/')
        : pathname.startsWith(path),
  )
  return (
    <nav className="main-nav" aria-label="主导航">
      {links.map((link) => {
        const targetIndex = primaryPaths.indexOf(link.href)
        if (link.href === '/writing') {
          const isCurrent = pathname === '/writing' || pathname.startsWith('/writing/')
          const isPosts = pathname === '/posts' || pathname.startsWith('/posts/')
          const isActive = isCurrent || isPosts
          const direction =
            isActive || currentIndex === -1
              ? undefined
              : targetIndex < currentIndex
                ? ['nav-back']
                : ['nav-forward']
          return (
            <DropdownNavItem
              key="writing-nav"
              href={link.href}
              aria-current={isCurrent ? 'page' : undefined}
              className={isActive ? 'active' : undefined}
              transitionTypes={direction}
              subId="writing-subnav"
              pathname={pathname}
              items={[{ href: '/posts', label: '帖子', current: isPosts }]}
            >
              {link.label}
            </DropdownNavItem>
          )
        }
        if (link.href === '/archive') {
          const isCurrent = pathname === '/archive'
          const isArchivePosts = pathname === '/archive/posts'
          const isActive = isCurrent || isArchivePosts
          const direction =
            isActive || currentIndex === -1
              ? undefined
              : targetIndex < currentIndex
                ? ['nav-back']
                : ['nav-forward']
          return (
            <DropdownNavItem
              key="archive-nav"
              href={link.href}
              aria-current={isCurrent ? 'page' : undefined}
              className={isActive ? 'active' : undefined}
              transitionTypes={direction}
              subId="archive-subnav"
              pathname={pathname}
              items={[
                { href: '/archive', label: '文章', current: isCurrent },
                { href: '/archive/posts', label: '帖子', current: isArchivePosts },
              ]}
            >
              {link.label}
            </DropdownNavItem>
          )
        }
        const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href)
        const direction =
          active || currentIndex === -1
            ? undefined
            : targetIndex < currentIndex
              ? ['nav-back']
              : ['nav-forward']
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={active ? 'active' : undefined}
            transitionTypes={direction}
          >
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
