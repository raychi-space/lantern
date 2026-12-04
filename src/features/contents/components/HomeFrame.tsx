'use client'

import { useLayoutEffect, useRef, type ReactNode } from 'react'

export function HomeFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const home = ref.current!
    const shell = home.closest('.site-shell')!
    const header = shell.querySelector<HTMLElement>('.site-header')!
    const footer = shell.querySelector<HTMLElement>('.site-footer')!
    const opening = home.querySelector<HTMLElement>('.home-intro-grid')!
    const recent = home.querySelector<HTMLElement>('.home-recent')!
    const list = recent.querySelector<HTMLElement>('.home-writing-list')
    const rows = list ? (Array.from(list.children) as HTMLElement[]) : []
    const minimum = Number(list?.dataset.minimum)
    function fit() {
      home.style.setProperty('--home-header-height', header.offsetHeight + 'px')
      home.style.setProperty('--home-footer-height', footer.offsetHeight + 'px')
      if (!list || !rows.length) return
      let count = minimum
      if (
        window.matchMedia('(min-width: 901px)').matches &&
        recent.querySelector('.home-reading')
      ) {
        // Measure hidden candidates at the list width without enlarging the first screen.
        list.dataset.measuring = ''
        const top = list.getBoundingClientRect().top - opening.getBoundingClientRect().top
        const available =
          window.innerHeight -
          header.offsetHeight -
          top -
          parseFloat(getComputedStyle(recent).paddingBottom) -
          1
        let used = 0
        count = 0
        for (const row of rows) {
          used += row.getBoundingClientRect().height
          if (used > available) break
          count++
        }
        delete list.dataset.measuring
        // Very short windows can grow naturally to keep the base set readable.
        count = Math.max(minimum, count)
      }
      rows.forEach((row, index) => {
        row.hidden = index >= count
      })
    }
    const observer = new ResizeObserver(fit)
    for (const element of [header, footer, opening])
      observer.observe(element, { box: 'border-box' })
    fit()
    window.addEventListener('resize', fit)
    document.fonts.addEventListener('loadingdone', fit)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', fit)
      document.fonts.removeEventListener('loadingdone', fit)
    }
  }, [children])
  return (
    <main ref={ref} className="home-page">
      {children}
    </main>
  )
}
