import { PostArchivePage, pageMetadata } from '@/features/contents'

export async function generateMetadata() {
  return pageMetadata('帖子归档', '/archive/posts', '按时间顺序归档全部短帖。')
}

export default async function ArchivePostsRoute({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; page?: string; month?: string; tag?: string }>
}) {
  return <PostArchivePage searchParams={searchParams} />
}
