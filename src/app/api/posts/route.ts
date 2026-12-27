import { NextRequest, NextResponse } from 'next/server'
import { contents } from '@/features/contents'
import { PublicApiError } from '@/shared/api/publicApi'

const MONTH_RE = /^\d{4}-(?:0[1-9]|1[0-2])$/
const WINDOW_MS = 60_000
const MAX_PER_MINUTE = 45
const MAX_TRACKED_IPS = 2048

const buckets = new Map<string, { window: number; count: number }>()
let lastSweepWindow = -1

function clientKey(request: NextRequest): string {
  const realIp = request.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    // Use the right-most proxy-appended IP when present to avoid spoofing via left-most header.
    const parts = forwarded
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    if (parts.length > 0) return parts[parts.length - 1]
  }
  return 'anonymous'
}

function allowRequest(key: string): boolean {
  const currentWindow = Math.floor(Date.now() / WINDOW_MS)
  if (lastSweepWindow < currentWindow) {
    lastSweepWindow = currentWindow
    for (const [k, v] of buckets) {
      if (v.window < currentWindow) buckets.delete(k)
    }
  }
  const bucketKey = !buckets.has(key) && buckets.size >= MAX_TRACKED_IPS ? '__overflow__' : key
  const existing = buckets.get(bucketKey)
  if (!existing || existing.window !== currentWindow) {
    buckets.set(bucketKey, { window: currentWindow, count: 1 })
    return true
  }
  if (existing.count >= MAX_PER_MINUTE) return false
  existing.count += 1
  return true
}

export async function GET(request: NextRequest) {
  if (!allowRequest(clientKey(request))) {
    return NextResponse.json(
      { error: 'RATE_LIMITED' },
      { status: 429, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const sp = request.nextUrl.searchParams
  const rawPage = Number(sp.get('page') ?? '1')
  const rawPageSize = Number(sp.get('pageSize') ?? '20')
  const page = Number.isInteger(rawPage) && rawPage > 0 && rawPage <= 100000 ? rawPage : 1
  const pageSize =
    Number.isInteger(rawPageSize) && rawPageSize > 0 && rawPageSize <= 50 ? rawPageSize : 20
  const tag = sp.get('tag')?.trim() || undefined
  const rawMonth = sp.get('month')?.trim() || undefined
  const month = rawMonth && MONTH_RE.test(rawMonth) ? rawMonth : undefined
  const monthMode = sp.get('monthMode') === 'exact' ? 'exact' : 'until'
  const sort = sp.get('sort') === 'oldest' ? 'oldest' : 'latest'

  try {
    const data = await contents({
      type: 'POST',
      page,
      pageSize,
      tag,
      month,
      monthMode: month ? monthMode : undefined,
      sort,
    })
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    if (error instanceof PublicApiError) {
      return NextResponse.json(
        { error: error.status === 429 ? 'RATE_LIMITED' : 'API_ERROR' },
        { status: error.status },
      )
    }
    return NextResponse.json({ error: 'UNAVAILABLE' }, { status: 503 })
  }
}
