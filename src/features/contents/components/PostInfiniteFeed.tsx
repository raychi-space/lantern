'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchClientPostFeed } from '@/shared/api/clientFeed'
import type { Page, PublicContent } from '../types'
import { PostTimeline } from './PostTimeline'

const MIN_LOAD_INTERVAL_MS = 1000

export function PostInfiniteFeed({
  initialItems,
  total,
  pageSize,
  tag,
  month,
}: {
  initialItems: PublicContent[]
  total: number
  pageSize: number
  tag?: string
  month?: string
}) {
  const [items, setItems] = useState<PublicContent[]>(initialItems)
  const [enterIds, setEnterIds] = useState<ReadonlySet<string>>(() => new Set())
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [rateLimited, setRateLimited] = useState(false)
  const [hasMore, setHasMore] = useState(initialItems.length < total)

  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const itemsRef = useRef<PublicContent[]>(initialItems)
  const inFlightRef = useRef(false)
  const requestEpochRef = useRef(0)
  const abortRef = useRef<AbortController | null>(null)
  const lastLoadedAtRef = useRef(0)
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    requestEpochRef.current += 1
    abortRef.current?.abort()
    abortRef.current = null
    if (cooldownTimerRef.current) {
      clearTimeout(cooldownTimerRef.current)
      cooldownTimerRef.current = null
    }
    itemsRef.current = initialItems
    setItems(initialItems)
    setEnterIds(new Set())
    setPage(1)
    setHasMore(initialItems.length < total)
    setErrorMessage(null)
    setRateLimited(false)
    setLoading(false)
    inFlightRef.current = false
  }, [initialItems, total, tag, month])

  useEffect(() => {
    return () => {
      requestEpochRef.current += 1
      abortRef.current?.abort()
      if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current)
    }
  }, [])

  const loadNext = useCallback(
    async (manual = false) => {
      if (inFlightRef.current || !hasMore) return
      if (!manual && rateLimited) return

      if (!manual) {
        const now = Date.now()
        const elapsed = now - lastLoadedAtRef.current
        if (elapsed < MIN_LOAD_INTERVAL_MS) {
          if (!cooldownTimerRef.current) {
            const scheduledEpoch = requestEpochRef.current
            cooldownTimerRef.current = setTimeout(() => {
              cooldownTimerRef.current = null
              if (scheduledEpoch === requestEpochRef.current) {
                void loadNext(false)
              }
            }, MIN_LOAD_INTERVAL_MS - elapsed)
          }
          return
        }
      } else if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current)
        cooldownTimerRef.current = null
      }

      const epoch = requestEpochRef.current
      const controller = new AbortController()
      abortRef.current = controller
      inFlightRef.current = true
      setLoading(true)
      setErrorMessage(null)

      const nextPage = page + 1
      const params = new URLSearchParams({
        page: String(nextPage),
        pageSize: String(pageSize),
      })
      if (tag) params.set('tag', tag)
      if (month) {
        params.set('month', month)
        params.set('monthMode', 'until')
      }

      try {
        const res = await fetchClientPostFeed<Page<PublicContent>>(params, controller.signal)
        if (epoch !== requestEpochRef.current) return
        lastLoadedAtRef.current = Date.now()
        if (!res.ok) {
          if (res.rateLimited) {
            setRateLimited(true)
            setErrorMessage('刷新太快了，请稍后再点击继续加载。')
          } else {
            setErrorMessage('加载更多帖子失败，请稍后重试。')
          }
          return
        }
        setRateLimited(false)
        const seen = new Set(itemsRef.current.map((item) => item.id))
        const appended = res.data.items.filter((item) => !seen.has(item.id))
        const merged = [...itemsRef.current, ...appended]
        itemsRef.current = merged
        setItems(merged)
        if (appended.length > 0) {
          setEnterIds((prev) => {
            const next = new Set(prev)
            for (const item of appended) next.add(item.id)
            return next
          })
        }
        setHasMore(merged.length < res.data.total && res.data.items.length > 0)
        setPage(nextPage)
      } catch {
        if (epoch !== requestEpochRef.current) return
        setErrorMessage('网络异常，请稍后重试。')
      } finally {
        if (epoch === requestEpochRef.current) {
          inFlightRef.current = false
          setLoading(false)
        }
      }
    },
    [hasMore, month, page, pageSize, rateLimited, tag],
  )

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || !hasMore || rateLimited) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadNext(false)
        }
      },
      { rootMargin: '220px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, loadNext, rateLimited])

  return (
    <div className="posts-feed-column">
      <PostTimeline items={items} tagBasePath="/posts" activeTag={tag} enterIds={enterIds} />
      <div className="posts-feed-footer" ref={sentinelRef}>
        {errorMessage && (
          <p className="posts-feed-status" role="alert">
            {errorMessage}
          </p>
        )}
        {hasMore ? (
          <button
            type="button"
            className="posts-load-more"
            disabled={loading}
            onClick={() => void loadNext(true)}
          >
            {loading ? '正在加载…' : '加载更多'}
          </button>
        ) : (
          <p className="posts-feed-end">已展示全部帖子</p>
        )}
      </div>
    </div>
  )
}
