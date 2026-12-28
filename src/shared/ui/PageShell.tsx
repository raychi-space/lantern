import type { ReactNode } from 'react'
import { PageIntro } from './PageIntro'
import { PageTransition } from './PageTransition'

export function PageShell({
  kicker,
  title,
  introChildren,
  className,
  beforeMain,
  sidebar,
  children,
}: {
  kicker?: string
  title: string
  introChildren?: ReactNode
  className?: string
  beforeMain?: ReactNode
  sidebar?: ReactNode
  children: ReactNode
}) {
  const mainClass = className ? `inner-page ${className}` : 'inner-page'
  return (
    <PageTransition>
      <main className={mainClass}>
        <PageIntro kicker={kicker} title={title}>
          {introChildren}
        </PageIntro>
        {beforeMain}
        {sidebar ? (
          <div className="posts-layout">
            <div className="posts-main">{children}</div>
            {sidebar}
          </div>
        ) : (
          children
        )}
      </main>
    </PageTransition>
  )
}
