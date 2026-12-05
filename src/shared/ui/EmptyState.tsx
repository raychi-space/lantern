import type { ReactNode } from 'react'
import { BrandMark } from './BrandMark'

/** 统一的空状态提示。inline 用于列表/卡片内的单行提示，默认用于整页空状态。 */
export function EmptyState({
  children,
  inline = false,
  action,
  role,
}: {
  children: ReactNode
  inline?: boolean
  action?: ReactNode
  role?: 'status' | 'alert'
}) {
  if (inline)
    return (
      <p className="empty-state-inline" role={role}>
        {children} {action}
      </p>
    )
  return (
    <div className="empty-state" role={role}>
      <BrandMark />
      <p>{children}</p>
      {action}
    </div>
  )
}
