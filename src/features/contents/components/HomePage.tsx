import Link from 'next/link'
import Image from 'next/image'
import headphoneGirlAvatar from '@/shared/assets/headphone-girl-avatar.webp'
import type { ReactNode } from 'react'
import { HomeFrame } from './HomeFrame'
import type { PublicContent, SiteSettings } from '../types'
import { externalLink, publicLinks } from '../links'
import { SocialLinks } from './SocialLinks'
import { PageTransition } from '@/shared/ui/PageTransition'
import { ContentCard } from './ContentCard'
import { ReadingReturnFocus } from './ReadingReturnFocus'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PostTimeline } from './PostTimeline'

function LatestWriting({ items, minimum }: { items: PublicContent[]; minimum: number }) {
  return (
    <section className="home-latest-group home-writings" aria-labelledby="recent-writing">
      <div className="home-list-heading home-section-title">
        <h2 id="recent-writing">最近的文章</h2>
        <Link href="/writing" transitionTypes={['nav-forward']}>
          全部文章
        </Link>
      </div>
      {items.length ? (
        <div className="article-list home-writing-list" data-minimum={minimum}>
          {items.map((item, index) => (
            <div key={item.id} hidden={index >= minimum}>
              <ContentCard item={item} origin={{ route: '/' }} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState inline>更多文章正在路上。</EmptyState>
      )}
    </section>
  )
}

export function HomePage({
  settings,
  writing,
  posts,
  reading,
  readingCount,
}: {
  settings: SiteSettings
  writing: PublicContent[]
  posts: PublicContent[]
  reading: ReactNode
  readingCount: number
}) {
  let characters = 0
  const visiblePosts: PublicContent[] = []
  for (const post of posts) {
    characters += Array.from((post.bodyMarkdown ?? '').trim()).length
    if (visiblePosts.length >= 3 && characters > 500) break
    visiblePosts.push(post)
  }
  const socialLinks = publicLinks([...settings.accounts, ...settings.contacts])
  const homepage = settings.homepage
  const projects = homepage.projects
  const showWriting = homepage.recentSections.some(
    (section) => section.visible && section.id === 'writing',
  )
  const showLead = homepage.recentSections.some(
    (section) => section.visible && section.id === 'featured',
  )
  const minimum = readingCount === 0 ? 5 : readingCount === 1 ? 4 : 3

  return (
    <PageTransition>
      <HomeFrame>
        <ReadingReturnFocus />
        <section className="home-intro-grid" aria-label="站主介绍与最近内容">
          <div className="home-profile-slot">
            <div className="home-profile">
              {settings.avatarUrl ? (
                <img
                  className="home-avatar"
                  src={settings.avatarUrl}
                  alt={`${settings.siteName}头像`}
                />
              ) : (
                <Image
                  className="home-avatar"
                  src={headphoneGirlAvatar}
                  alt={`${settings.siteName}头像`}
                  sizes="(max-width: 650px) 104px, 128px"
                />
              )}
              <p className="home-kicker">Mia San Mia</p>
              <h1 className={homepage.focus ? undefined : 'sr-only'}>
                {homepage.focus || settings.siteName}
              </h1>
              <p className="home-bio">{settings.intro}</p>
              {socialLinks.length > 0 && (
                <div className="home-socials" aria-label="社交账号与外部链接">
                  {socialLinks.map((link) => (
                    <Link
                      key={`${link.label}-${link.href}`}
                      href={link.href}
                      target={externalLink(link.href) ? '_blank' : undefined}
                      rel={externalLink(link.href) ? 'noopener noreferrer' : undefined}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
              <SocialLinks accounts={settings.socialAccounts} />
            </div>
          </div>
          <div className="home-recent">
            {reading}
            {(showWriting || showLead) && (
              <LatestWriting
                items={showWriting ? writing : writing.slice(0, 1)}
                minimum={minimum}
              />
            )}
          </div>
        </section>

        <section className="home-posts-section" aria-labelledby="home-posts-title">
          <div className="home-list-heading home-section-title">
            <h2 id="home-posts-title">帖子</h2>
          </div>
          {visiblePosts.length ? (
            <PostTimeline items={visiblePosts} origin={{ route: '/' }} />
          ) : (
            <EmptyState inline>最近还没有帖子。</EmptyState>
          )}
          <div className="home-list-heading home-posts-more">
            <Link href="/posts" transitionTypes={['nav-forward']}>
              全部帖子
            </Link>
          </div>
        </section>

        {projects.length > 0 && (
          <section className="home-projects" aria-labelledby="projects-title">
            <div className="home-section-title">
              <p className="eyebrow">IN PROGRESS</p>
              <h2 id="projects-title">最近在做</h2>
              {settings.projectIntro && <p>{settings.projectIntro}</p>}
            </div>
            <div className="home-project-grid">
              {projects.map((project, index) => (
                <Link
                  className="home-project"
                  key={`${project.href}-${index}`}
                  href={project.href}
                  target={externalLink(project.href) ? '_blank' : undefined}
                  rel={externalLink(project.href) ? 'noopener noreferrer' : undefined}
                >
                  <div className="home-project-top">
                    <h3>{project.name}</h3>
                    <span>{project.status}</span>
                  </div>
                  <p>{project.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </HomeFrame>
    </PageTransition>
  )
}
