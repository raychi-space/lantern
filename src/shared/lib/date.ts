const slashDateFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const shortDateFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

const longDateFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function formatWith(formatter: Intl.DateTimeFormat, value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return ''
  return formatter.format(date)
}

export const formatShanghaiSlashDate = (value: string | Date) =>
  formatWith(slashDateFormatter, value)

export const formatShanghaiShortDate = (value: string | Date) =>
  formatWith(shortDateFormatter, value)

export const formatShanghaiLongDate = (value: string | Date) => formatWith(longDateFormatter, value)

export const formatShanghaiDateTime = (value: string | Date) => {
  const formatted = formatWith(dateTimeFormatter, value)
  return formatted ? formatted.replace(' ', ' · ') : ''
}

export function formatShanghaiMonthLabel(month: string): string {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month)
  if (!match) return month
  return `${match[1]} 年 ${Number(match[2])} 月`
}
