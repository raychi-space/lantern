'use client'

import { useEffect } from 'react'
import { restoreAnchorFromHash } from '../reading-origin'

export function ReadingReturnFocus() {
  useEffect(() => {
    const id = restoreAnchorFromHash(window.location.hash)
    if (!id) return
    const frame = requestAnimationFrame(() => {
      const row = document.getElementById(id)
      // Resizing may have removed the row from the homepage's visible selection.
      const target = row?.closest('[hidden]')
        ? row.closest('.home-writings')?.querySelector<HTMLElement>('a')
        : row
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return null
}
