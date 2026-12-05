import { ContentDetail, contentMetadata, readingOriginFromParams } from '@/features/contents'
import { commentsConfig, GithubComments } from '@/features/comments'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const metadata = await contentMetadata('POST', (await params).slug)
  return { ...metadata, other: { 'giscus:backlink': String(metadata.alternates?.canonical) } }
}

export default async function PostPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const config = commentsConfig()
  return (
    <ContentDetail
      type="POST"
      slug={(await params).slug}
      origin={readingOriginFromParams(await searchParams)}
      footer={
        config
          ? (item) => <GithubComments key={item.id} config={config} contentId={item.id} />
          : undefined
      }
    />
  )
}
