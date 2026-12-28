import { ContentSwap } from '@/shared/ui/ContentSwap'
import { FilterLinks } from '@/shared/ui/FilterLinks'
import { Pagination } from '@/shared/ui/Pagination'
import { RetryLink } from '@/shared/ui/RetryLink'
import { EmptyState } from '@/shared/ui/EmptyState'
import { formatShanghaiSlashDate } from '@/shared/lib/date'
import type { DiscoveryEntry, DiscoveryPage } from './types'
import { SourceDisclosure } from './SourceDisclosure'

const date = formatShanghaiSlashDate
const href = (query: Record<string, string>) => '/reading?' + new URLSearchParams(query)

function Entries({ items }: { items: DiscoveryEntry[] }) {
  return (
    <div className="discovery-grid">
      {items.map((item, index) => (
        <article className="discovery-entry" key={item.id} id={'item-' + item.id}>
          <div className="discovery-meta">
            <span>{String(index + 1).padStart(2, '0')}</span>
            {item.publishedAt && <time dateTime={item.publishedAt}>{date(item.publishedAt)}</time>}
            {item.sourceCount > 1 && <span>{item.sourceCount} 个来源</span>}
          </div>
          <h3>{item.title}</h3>
          {item.summary && <p className="discovery-summary">{item.summary}</p>}
          {item.sources.length === 1 ? (
            <a
              className="discovery-original"
              href={item.sources[0].url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.sources[0].name || '原文'}
            </a>
          ) : item.sources.length > 1 ? (
            <SourceDisclosure sources={item.sources} />
          ) : null}
        </article>
      ))}
    </div>
  )
}

export function Discovery({
  data,
  retryHref,
  cursor,
}: {
  data: DiscoveryPage
  retryHref: string
  cursor?: string
}) {
  const report = data.report
  return (
    <>
      <FilterLinks
        label="精选内容"
        items={(
          [
            ['hot', '热榜'],
            ['latest', '最新'],
            ['reports', '汇总'],
          ] as const
        ).map(([view, label]) => ({
          label,
          href: href({ view }),
          current: data.view === view,
        }))}
      />
      {data.view === 'reports' && (
        <div className="discovery-report-controls">
          <FilterLinks
            label="汇总周期"
            items={(
              [
                ['daily', '日刊'],
                ['weekly', '周刊'],
                ['monthly', '月刊'],
              ] as const
            ).map(([period, label]) => ({
              label,
              href: href({ view: 'reports', period }),
              current: data.period === period,
            }))}
          />
          {data.issues.length > 0 && (
            <form action={`${process.env.RAYCHI_BASE_PATH ?? ''}/reading`}>
              <input type="hidden" name="view" value="reports" />
              <input type="hidden" name="period" value={data.period} />
              <label htmlFor="reading-issue" className="sr-only">
                历史期数
              </label>
              <select id="reading-issue" name="key" defaultValue={data.key}>
                <option value="latest">最新一期</option>
                {data.issues.map((issue) => (
                  <option key={issue.key} value={issue.key}>
                    {issue.key}
                  </option>
                ))}
              </select>
              <button type="submit">查看</button>
            </form>
          )}
        </div>
      )}
      <ContentSwap swapKey={`${data.view}|${data.period}|${data.key ?? ''}|${cursor ?? ''}`}>
        {!data.available ? (
          <EmptyState role="alert" action={<RetryLink href={retryHref} />}>
            暂时无法加载精选内容。
          </EmptyState>
        ) : (
          <>
            {data.stale && (
              <p role="status" className="reading-note-status">
                暂时无法更新，先展示最近的内容。
              </p>
            )}
            {data.view === 'reports' ? (
              report ? (
                <div className="discovery-report">
                  <header className="discovery-report-heading">
                    <p>
                      {report.key}
                      {report.generatedAt && (
                        <time dateTime={report.generatedAt}> · {date(report.generatedAt)}</time>
                      )}
                    </p>
                    {report.title && <h2>{report.title}</h2>}
                    {report.intro && <p>{report.intro}</p>}
                  </header>
                  {report.sections.map((section, i) => (
                    <section className="discovery-section" key={section.label + i}>
                      <h2>{section.label}</h2>
                      {section.summary && <p>{section.summary}</p>}
                      <Entries items={section.items} />
                    </section>
                  ))}
                  {report.sections.every((section) => section.items.length === 0) && (
                    <EmptyState>这一期暂时没有内容。</EmptyState>
                  )}
                </div>
              ) : (
                <EmptyState>这一期汇总尚未发布。</EmptyState>
              )
            ) : data.items.length ? (
              <Entries items={data.items} />
            ) : (
              <EmptyState>还没有新内容，过会儿再来看看。</EmptyState>
            )}
            {data.nextCursor && (
              <Pagination
                label="精选分页"
                next={href({ view: 'latest', cursor: data.nextCursor })}
                nextLabel="查看更多"
              />
            )}
          </>
        )}
      </ContentSwap>
    </>
  )
}
