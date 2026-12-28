export { ArchivePage as default } from '@/features/contents'
import { filterValue, pageMetadata } from '@/features/contents'

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{
    month?: string | string[]
    articlesCategory?: string | string[]
    articlesTag?: string | string[]
  }>
}) {
  const { month, articlesCategory, articlesTag } = await searchParams
  const filtered = Boolean(
    filterValue(month) || filterValue(articlesCategory) || filterValue(articlesTag),
  )
  return pageMetadata('文章归档', '/archive', '按时间归档已发布的文章。', !filtered)
}
