import { readingDiscovery } from './api'

const HOME_READING_TIMEOUT_MS = 1500
const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export async function homeHighlights(now = new Date()) {
  const deadline = performance.now() + HOME_READING_TIMEOUT_MS
  const today = calendar.format(now)
  const monday = new Date(today + 'T00:00:00Z')
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7))
  const weekStart = monday.toISOString().slice(0, 10)
  const thursday = new Date(monday)
  thursday.setUTCDate(thursday.getUTCDate() + 3)
  const year = thursday.getUTCFullYear()
  const week = Math.floor((thursday.getTime() - Date.UTC(year, 0, 1)) / 604800000) + 1
  const weekKey = year + '-W' + String(week).padStart(2, '0')

  async function read(params: Record<string, string>) {
    const remaining = Math.ceil(deadline - performance.now())
    if (remaining <= 0) return []
    const query = new URLSearchParams(params)
    const data = await readingDiscovery(query, remaining).catch(() => null)
    if (!data?.available || data.mode !== 'aihot') return []
    if (params.view === 'reports' && data.report?.key !== params.key) return []
    const items = data.report
      ? data.report.sections.flatMap((section) => section.items)
      : data.items
    return items.map((item) => ({
      title: item.title,
      href: '/reading?' + query + '#item-' + encodeURIComponent(item.id),
      source: item.sources[0]?.name,
      day: item.publishedAt ? calendar.format(new Date(item.publishedAt)) : '',
    }))
  }

  const [hot, daily, latest] = await Promise.all([
    read({ view: 'hot' }),
    read({ view: 'reports', period: 'daily', key: today }),
    read({ view: 'latest' }),
  ])
  const ranked = (entries: typeof hot) =>
    entries
      .filter((item, i) => item.title && entries.findIndex((e) => e.title === item.title) === i)
      .slice(0, 3)
  const todays = ranked([
    ...hot.filter((e) => e.day === today),
    ...daily,
    ...latest.filter((e) => e.day === today),
  ])
  if (todays.length) return { title: '今日要闻', items: todays }
  const weekly = await read({ view: 'reports', period: 'weekly', key: weekKey })
  const thisWeek = (e: (typeof hot)[number]) => e.day >= weekStart && e.day <= today
  return {
    title: '本周要闻',
    items: ranked([...hot.filter(thisWeek), ...weekly, ...latest.filter(thisWeek)]),
  }
}
