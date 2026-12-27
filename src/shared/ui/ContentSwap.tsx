import type { ReactNode } from 'react'

export function ContentSwap({ swapKey, children }: { swapKey: string; children: ReactNode }) {
  return (
    <div key={swapKey} className="content-swap">
      {children}
    </div>
  )
}
