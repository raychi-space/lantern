'use client'

import { useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'lantern-theme'

export function ThemeToggle() {
  const [light, setLight] = useState(true)
  const targetRef = useRef(true)
  const transitionRef = useRef<ViewTransition | null>(null)

  useEffect(() => {
    setLight(document.documentElement.dataset.theme !== 'dark')
    return () => {
      if (!transitionRef.current) return
      transitionRef.current.skipTransition()
      transitionRef.current = null
      delete document.documentElement.dataset.curtain
    }
  }, [])

  function applyTheme() {
    const next = targetRef.current ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    setLight(targetRef.current)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* 隐私模式下仍可切换本页配色。 */
    }
  }

  function toggle() {
    const root = document.documentElement
    const active = transitionRef.current
    if (active) {
      // A second click can arrive before the first snapshot has been captured.
      targetRef.current = !targetRef.current
      active.skipTransition()
      applyTheme()
      return
    }

    targetRef.current = root.dataset.theme === 'dark'
    if (
      !document.startViewTransition ||
      document.activeViewTransition ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      applyTheme()
      return
    }

    root.dataset.curtain = targetRef.current ? 'open' : 'draw'
    try {
      const transition = document.startViewTransition(() => {
        if (transitionRef.current === transition) applyTheme()
      })
      transitionRef.current = transition
      const finish = () => {
        if (transitionRef.current !== transition) return
        transitionRef.current = null
        delete root.dataset.curtain
      }
      // Skipping the animation rejects ready, while the theme update still runs.
      transition.ready.catch(() => {})
      transition.finished.then(finish, finish)
    } catch {
      delete root.dataset.curtain
      applyTheme()
    }
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={light ? '切换到深蓝纸感主题' : '切换到米白纸感主题'}
      title="切换主题"
    >
      <svg
        className="icon-sun"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7" />
      </svg>
      <svg className="icon-moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.4 14.2A8.5 8.5 0 1 1 9.8 3.6a7 7 0 1 0 10.6 10.6Z" />
      </svg>
    </button>
  )
}
