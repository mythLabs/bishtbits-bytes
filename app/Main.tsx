import { slug } from 'github-slugger'
import Image from '@/components/Image'
import Link from '@/components/Link'
import InteractiveBadge from '@/components/interactives/InteractiveBadge'
import Tag, { formatTag } from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
import { INTERACTIVES, getInteractiveForPost } from '@/data/interactives'
import { formatDate, hasUpdatedDate } from '@/lib/content'

function getTopTopics(posts: Array<{ tags?: string[] }>, limit = 7) {
  const counts = new Map<string, number>()
  for (const post of posts) {
    const seen = new Set<string>()
    for (const rawTag of post.tags ?? []) {
      const normalized = slug(rawTag)
      if (!normalized || seen.has(normalized)) continue
      seen.add(normalized)
      counts.set(normalized, (counts.get(normalized) ?? 0) + 1)
    }
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || formatTag(a[0]).localeCompare(formatTag(b[0])))
    .slice(0, limit)
    .map(([tag]) => ({
      label: formatTag(tag),
      href: `/tags/${tag}`,
    }))
}

export default function Home({ posts }) {
  const [featuredPost, ...otherPosts] = posts
  const featuredInteractive = featuredPost ? getInteractiveForPost(featuredPost.slug) : undefined
  const recentPosts = otherPosts.slice(0, 6)
  const topicLinks = getTopTopics(posts, 7)
  const featuredInteractives = INTERACTIVES.slice(0, 4)

  return (
    <>
      <div>
        <div className="border-b border-gray-200 pb-8 pt-6 dark:border-gray-800 xl:flex xl:items-center xl:justify-between xl:gap-10">
          <div className="min-w-0">
            <div className="max-w-2xl space-y-3">
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl md:text-5xl">
                Think in systems,{' '}
                <span className="text-primary-600 dark:text-primary-400">not syntax.</span>
              </h1>
              <p className="text-base leading-7 text-gray-600 dark:text-gray-300 sm:text-lg">
                Friendly deep dives into architecture, containers, networking, and Linux—focused on
                how things really behave underneath.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-5">
              {topicLinks.map((topic) => (
                <Link
                  key={topic.href}
                  href={topic.href}
                  className="inline-flex min-h-[40px] items-center rounded-md border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:border-primary-500/60 hover:text-primary-600 dark:border-gray-800 dark:text-gray-300 dark:hover:border-primary-400/60 dark:hover:text-primary-400 sm:min-h-0 sm:px-2.5 sm:py-1"
                >
                  {topic.label}
                </Link>
              ))}
            </div>
          </div>

          <aside
            aria-label="About the author"
            className="mt-6 flex items-center gap-4 rounded-xl border border-gray-200 bg-[#f6f3ec]/70 p-4 dark:border-gray-800 dark:bg-gray-900/60 xl:mt-0 xl:w-80 xl:shrink-0 xl:p-5"
          >
            <Image
              src="/static/images/profile.jpg"
              alt={siteMetadata.author}
              width={64}
              height={64}
              priority
              className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-amber-500/30 dark:ring-amber-400/30 sm:h-16 sm:w-16"
            />
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-gray-900 dark:text-gray-100">
                Hey, I&apos;m Amit
              </p>
              <p className="text-xs font-medium text-primary-600 dark:text-primary-400">
                Writing software since 2016
              </p>
              <p className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                Welcome to my Engineering Notes
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs font-medium">
                <Link
                  href="/about"
                  className="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
                >
                  About me &rarr;
                </Link>
                <span aria-hidden="true" className="text-gray-400 dark:text-gray-600">
                  &middot;
                </span>
                <Link
                  href="/blog"
                  className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  {posts.length} articles
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {!posts.length && <p className="py-8 text-gray-600 dark:text-gray-400">No posts found.</p>}

        {featuredPost && (
          <article className="group relative my-8 rounded-xl border border-gray-200 bg-[#f6f3ec]/70 p-6 transition hover:border-amber-500/40 active:bg-[#f6f3ec] has-[.stretched-link:focus-visible]:ring-2 has-[.stretched-link:focus-visible]:ring-primary-500/70 dark:border-gray-800 dark:bg-gray-900/60 dark:hover:border-amber-400/40 dark:active:bg-gray-900 dark:has-[.stretched-link:focus-visible]:ring-primary-400/70 sm:p-8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-gray-600 dark:text-gray-400">
                <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                  Latest
                </span>
                <time dateTime={featuredPost.date}>
                  {formatDate(featuredPost.date, siteMetadata.locale)}
                </time>
                {hasUpdatedDate(featuredPost.date, featuredPost.lastmod) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Updated{' '}
                      <time dateTime={featuredPost.lastmod}>
                        {formatDate(featuredPost.lastmod, siteMetadata.locale)}
                      </time>
                    </span>
                  </>
                )}
                {featuredPost.readingTime?.text && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{featuredPost.readingTime.text}</span>
                  </>
                )}
              </div>
              <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                <Link
                  href={`/blog/${featuredPost.slug}`}
                  className="stretched-link text-gray-900 after:absolute after:inset-0 focus-visible:outline-none group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400"
                >
                  {featuredPost.title}
                </Link>
              </h2>
              <div className="relative z-10 flex flex-wrap items-center gap-2">
                {featuredPost.tags?.map((tag) => (
                  <Tag key={tag} text={tag} />
                ))}
                {featuredInteractive && <InteractiveBadge interactive={featuredInteractive} />}
              </div>
              <p className="prose max-w-none text-gray-600 dark:text-gray-300">
                {featuredPost.summary}
              </p>
              <div className="inline-flex items-center gap-1 pt-1 text-sm font-semibold text-primary-600 dark:text-primary-400">
                <span>Read article</span>
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  &rarr;
                </span>
              </div>
            </div>
          </article>
        )}

        {recentPosts.length > 0 && (
          <section className="pt-2">
            <h2 className="pb-2 text-xs font-semibold uppercase tracking-widest text-gray-600 dark:text-gray-400">
              Recent posts
            </h2>
            <ul className="divide-y divide-gray-200 dark:divide-gray-800">
              {recentPosts.map((post) => {
                const { slug, date, lastmod, title, summary, tags, readingTime } = post
                const isUpdated = hasUpdatedDate(date, lastmod)
                const interactive = getInteractiveForPost(slug)
                return (
                  <li key={slug} className="py-2">
                    <article className="group relative -mx-3 rounded-xl px-3 py-4 transition hover:bg-[#f6f3ec]/60 active:bg-[#f6f3ec] has-[.stretched-link:focus-visible]:ring-2 has-[.stretched-link:focus-visible]:ring-primary-500/70 dark:hover:bg-gray-900/50 dark:active:bg-gray-900 dark:has-[.stretched-link:focus-visible]:ring-primary-400/70 sm:-mx-4 sm:px-4">
                      <div className="space-y-2 lg:grid lg:grid-cols-4 lg:items-baseline lg:space-y-0">
                        <dl className="space-y-1">
                          <dt className="sr-only">Published on</dt>
                          <dd className="text-sm font-medium leading-6 text-gray-600 dark:text-gray-400">
                            <time dateTime={date}>{formatDate(date, siteMetadata.locale)}</time>
                            {isUpdated && (
                              <span className="ml-2 text-xs text-gray-600 dark:text-gray-400 lg:ml-0 lg:block">
                                Updated{' '}
                                <time dateTime={lastmod}>
                                  {formatDate(lastmod, siteMetadata.locale)}
                                </time>
                              </span>
                            )}
                            {readingTime?.text && (
                              <span className="ml-2 lg:ml-0 lg:block">{readingTime.text}</span>
                            )}
                          </dd>
                        </dl>
                        <div className="space-y-3 lg:col-span-3">
                          <div className="space-y-2">
                            <h3 className="font-display text-xl font-bold leading-7 tracking-tight sm:text-2xl sm:leading-8">
                              <Link
                                href={`/blog/${slug}`}
                                className="stretched-link text-gray-900 after:absolute after:inset-0 focus-visible:outline-none group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400"
                              >
                                {title}
                              </Link>
                            </h3>
                            <div className="relative z-10 flex flex-wrap items-center gap-2">
                              {tags?.map((tag) => (
                                <Tag key={tag} text={tag} />
                              ))}
                              {interactive && <InteractiveBadge interactive={interactive} />}
                            </div>
                          </div>
                          <p className="prose max-w-none text-gray-600 dark:text-gray-400">
                            {summary}
                          </p>
                          <div className="inline-flex items-center gap-1 text-sm font-medium text-primary-600 dark:text-primary-400">
                            <span>Read article</span>
                            <span
                              aria-hidden="true"
                              className="transition-transform group-hover:translate-x-1"
                            >
                              &rarr;
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
        {featuredInteractives.length > 0 && (
          <section className="mt-8 border-t border-gray-200 pt-8 dark:border-gray-800">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <div className="space-y-1">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-600 dark:text-gray-400">
                  Interactives
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Hands-on visual playgrounds to build intuition before diving into the code.
                </p>
              </div>
              <Link
                href="/interactives"
                className="group inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 sm:min-h-0"
              >
                <span>View all ({INTERACTIVES.length})</span>
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  &rarr;
                </span>
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {featuredInteractives.map((item) => (
                <Link
                  key={item.slug}
                  href={`/interactives/${item.slug}`}
                  className="group flex min-w-0 flex-col justify-between rounded-xl border border-gray-200 bg-[#f6f3ec]/60 p-4 transition hover:border-primary-500/45 hover:bg-[#f6f3ec] dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-primary-400/45 dark:hover:bg-gray-900"
                >
                  <div className="space-y-1.5">
                    <div className="font-mono text-[11px] font-medium text-primary-600 dark:text-primary-400">
                      {item.category}
                    </div>
                    <div className="font-display text-base font-bold leading-snug text-gray-900 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400">
                      {item.title}
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                      {item.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 text-base font-medium leading-6">
        <Link
          href="/interactives"
          className="group inline-flex min-h-[44px] items-center gap-1 text-gray-700 hover:text-primary-600 dark:text-gray-300 dark:hover:text-primary-400 sm:min-h-0"
        >
          <span>Interactives</span>
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
            &rarr;
          </span>
        </Link>
        {posts.length > 7 && (
          <Link
            href="/blog"
            className="group inline-flex min-h-[44px] items-center gap-1 text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 sm:min-h-0"
          >
            <span>All posts ({posts.length})</span>
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              &rarr;
            </span>
          </Link>
        )}
      </div>
    </>
  )
}
