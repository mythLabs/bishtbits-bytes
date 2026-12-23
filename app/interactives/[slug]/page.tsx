import { Metadata } from 'next'
import dynamic from 'next/dynamic'
import { notFound } from 'next/navigation'
import CopyLinkButton from '@/components/CopyLinkButton'
import Link from '@/components/Link'
import { INTERACTIVES, getInteractiveBySlug } from '@/data/interactives'
import { genPageMetadata } from 'app/seo'

function InteractiveLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading interactive"
      className="min-h-[420px] animate-pulse rounded-xl border border-gray-200 bg-[#fcfbf8] p-4 dark:border-gray-800 dark:bg-gray-900/70 sm:p-6"
    >
      <div className="h-6 w-48 rounded bg-gray-200 dark:bg-gray-800" />
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="h-56 rounded-xl bg-gray-200/70 dark:bg-gray-800/70" />
        <div className="h-56 rounded-xl bg-gray-200/70 dark:bg-gray-800/70" />
      </div>
    </div>
  )
}

const CorsPreflightExplorer = dynamic(
  () => import('@/components/interactives/CorsPreflightExplorer'),
  { loading: InteractiveLoadingSkeleton }
)
const DatabasePicker = dynamic(() => import('@/components/interactives/DatabasePicker'), {
  loading: InteractiveLoadingSkeleton,
})
const DockerMultiStageVisualizer = dynamic(
  () => import('@/components/interactives/DockerMultiStageVisualizer'),
  { loading: InteractiveLoadingSkeleton }
)
const GitRebaseMergeVisualizer = dynamic(
  () => import('@/components/interactives/GitRebaseMergeVisualizer'),
  { loading: InteractiveLoadingSkeleton }
)
const HttpCacheSimulator = dynamic(() => import('@/components/interactives/HttpCacheSimulator'), {
  loading: InteractiveLoadingSkeleton,
})
const K8sNetworkingTracer = dynamic(() => import('@/components/interactives/K8sNetworkingTracer'), {
  loading: InteractiveLoadingSkeleton,
})
const LinuxProcessExplorer = dynamic(
  () => import('@/components/interactives/LinuxProcessExplorer'),
  { loading: InteractiveLoadingSkeleton }
)
const LoadBalancerRouter = dynamic(() => import('@/components/interactives/LoadBalancerRouter'), {
  loading: InteractiveLoadingSkeleton,
})
const RateLimiterSimulator = dynamic(
  () => import('@/components/interactives/RateLimiterSimulator'),
  { loading: InteractiveLoadingSkeleton }
)
const TlsReadinessChecker = dynamic(() => import('@/components/interactives/TlsReadinessChecker'), {
  loading: InteractiveLoadingSkeleton,
})
const UrlToPageWaterfall = dynamic(() => import('@/components/interactives/UrlToPageWaterfall'), {
  loading: InteractiveLoadingSkeleton,
})

function renderInteractive(slug: string) {
  switch (slug) {
    case 'rate-limiter':
      return <RateLimiterSimulator />
    case 'http-caching':
      return <HttpCacheSimulator />
    case 'tls-readiness':
      return <TlsReadinessChecker />
    case 'database-picker':
      return <DatabasePicker />
    case 'cors-preflight':
      return <CorsPreflightExplorer />
    case 'docker-multi-stage':
      return <DockerMultiStageVisualizer />
    case 'l4-vs-l7-load-balancer':
      return <LoadBalancerRouter />
    case 'url-to-page':
      return <UrlToPageWaterfall />
    case 'git-rebase':
      return <GitRebaseMergeVisualizer />
    case 'k8s-networking':
      return <K8sNetworkingTracer />
    case 'linux-processes':
      return <LinuxProcessExplorer />
    default:
      return null
  }
}

export const dynamicParams = false

export async function generateStaticParams() {
  return INTERACTIVES.map((item) => ({ slug: item.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata | undefined> {
  const { slug } = await params
  const interactive = getInteractiveBySlug(slug)
  if (!interactive) return undefined

  return genPageMetadata({
    title: interactive.title,
    description: interactive.description,
    image: `/api/og?interactive=${interactive.slug}`,
    canonical: `/interactives/${interactive.slug}`,
  })
}

export default async function InteractiveDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const currentIndex = INTERACTIVES.findIndex((item) => item.slug === slug)
  const interactive = currentIndex >= 0 ? INTERACTIVES[currentIndex] : undefined
  if (!interactive) {
    notFound()
  }
  const prevInteractive =
    INTERACTIVES[(currentIndex - 1 + INTERACTIVES.length) % INTERACTIVES.length]
  const nextInteractive = INTERACTIVES[(currentIndex + 1) % INTERACTIVES.length]

  return (
    <div className="space-y-6 pb-12 pt-6">
      <div className="space-y-3 border-b border-gray-200 pb-6 dark:border-gray-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium">
            <Link
              href="/interactives"
              className="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
            >
              &larr; Interactives
            </Link>
            <span aria-hidden="true" className="text-gray-400 dark:text-gray-600">
              /
            </span>
            <span className="text-gray-600 dark:text-gray-400">{interactive.category}</span>
          </nav>
          <CopyLinkButton />
        </div>

        <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-gray-900 dark:text-gray-100 sm:text-3xl md:text-4xl">
          {interactive.title}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-gray-600 dark:text-gray-300">
          {interactive.description}
        </p>

        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 pt-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {INTERACTIVES.map((item) => {
            const active = item.slug === interactive.slug
            return (
              <Link
                key={item.slug}
                href={`/interactives/${item.slug}`}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-[40px] shrink-0 touch-manipulation items-center rounded-md border px-2.5 py-1 text-xs font-medium transition sm:min-h-0 ${
                  active
                    ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300'
                }`}
              >
                {item.shortTitle}
              </Link>
            )
          })}
        </div>
      </div>

      {renderInteractive(interactive.slug)}

      <aside className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-[#f6f3ec]/70 p-5 dark:border-gray-800 dark:bg-gray-900/60 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
            Companion Deep Dive
          </div>
          <div className="font-display text-base font-bold text-gray-900 dark:text-gray-100">
            {interactive.articleTitle}
          </div>
        </div>
        <Link
          href={`/blog/${interactive.articleSlug}`}
          className="inline-flex min-h-[42px] shrink-0 touch-manipulation items-center justify-center gap-1 rounded-lg bg-primary-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-600 dark:bg-primary-400 dark:text-gray-950 dark:hover:bg-primary-300 sm:min-h-0"
        >
          <span>Read the article</span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </aside>

      <nav aria-label="More interactives" className="grid gap-3 pt-1 sm:grid-cols-2">
        <Link
          href={`/interactives/${prevInteractive.slug}`}
          className="group min-w-0 touch-manipulation rounded-xl border border-gray-200 bg-white p-4 transition hover:border-primary-500/45 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-primary-400/45"
        >
          <div className="font-mono text-[11px] font-medium text-gray-500 dark:text-gray-400">
            &larr; Previous
          </div>
          <div className="mt-1 truncate font-display text-sm font-bold text-gray-900 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400">
            {prevInteractive.title}
          </div>
        </Link>
        <Link
          href={`/interactives/${nextInteractive.slug}`}
          className="group min-w-0 touch-manipulation rounded-xl border border-gray-200 bg-white p-4 text-left transition hover:border-primary-500/45 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-primary-400/45 sm:text-right"
        >
          <div className="font-mono text-[11px] font-medium text-gray-500 dark:text-gray-400">
            Next &rarr;
          </div>
          <div className="mt-1 truncate font-display text-sm font-bold text-gray-900 group-hover:text-primary-600 dark:text-gray-100 dark:group-hover:text-primary-400">
            {nextInteractive.title}
          </div>
        </Link>
      </nav>
    </div>
  )
}
