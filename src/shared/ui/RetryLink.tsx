/** A full navigation fetches the same server query even when its route is cached. */
export function RetryLink({ href }: { href: string }) {
  return (
    <a className="status-action" href={(process.env.RAYCHI_BASE_PATH ?? '') + href}>
      重试
    </a>
  )
}
