import { Metadata } from 'next'
import dynamic from 'next/dynamic'
import { notFound } from 'next/navigation'
import Link from '@/components/Link'
import { SIMULATORS, getSimulatorBySlug } from '@/data/simulators'
import { genPageMetadata } from 'app/seo'

function SimulatorLoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading simulator"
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

const DatabasePicker = dynamic(() => import('@/components/simulators/DatabasePicker'), {
  loading: SimulatorLoadingSkeleton,
})
const HttpCacheSimulator = dynamic(() => import('@/components/simulators/HttpCacheSimulator'), {
  loading: SimulatorLoadingSkeleton,
})
const RateLimiterSimulator = dynamic(() => import('@/components/simulators/RateLimiterSimulator'), {
  loading: SimulatorLoadingSkeleton,
})
const TlsReadinessChecker = dynamic(() => import('@/components/simulators/TlsReadinessChecker'), {
  loading: SimulatorLoadingSkeleton,
})

function renderSimulator(slug: string) {
  switch (slug) {
    case 'rate-limiter':
      return <RateLimiterSimulator />
    case 'http-caching':
      return <HttpCacheSimulator />
    case 'tls-readiness':
      return <TlsReadinessChecker />
    case 'database-picker':
      return <DatabasePicker />
    default:
      return null
  }
}

export async function generateStaticParams() {
  return SIMULATORS.map((sim) => ({ slug: sim.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata | undefined> {
  const { slug } = await params
  const sim = getSimulatorBySlug(slug)
  if (!sim) return undefined

  return genPageMetadata({
    title: sim.title,
    description: sim.description,
    canonical: `/interactives/${sim.slug}`,
  })
}

export default async function InteractiveDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const sim = getSimulatorBySlug(slug)
  if (!sim) {
    notFound()
  }

  return (
    <div className="space-y-6 pb-12 pt-6">
      <div className="space-y-3 border-b border-gray-200 pb-6 dark:border-gray-800">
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
          <span className="text-gray-600 dark:text-gray-400">{sim.category}</span>
        </nav>

        <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-gray-900 dark:text-gray-100 sm:text-3xl md:text-4xl">
          {sim.title}
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-gray-600 dark:text-gray-300">
          {sim.description}
        </p>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {SIMULATORS.map((item) => {
            const active = item.slug === sim.slug
            return (
              <Link
                key={item.slug}
                href={`/interactives/${item.slug}`}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex min-h-[40px] touch-manipulation items-center rounded-md border px-2.5 py-1 text-xs font-medium transition sm:min-h-0 ${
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

      {renderSimulator(sim.slug)}

      <aside className="flex flex-col justify-between gap-4 rounded-xl border border-gray-200 bg-[#f6f3ec]/70 p-5 dark:border-gray-800 dark:bg-gray-900/60 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
            Companion Deep Dive
          </div>
          <div className="font-display text-base font-bold text-gray-900 dark:text-gray-100">
            {sim.articleTitle}
          </div>
        </div>
        <Link
          href={`/blog/${sim.articleSlug}`}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1 rounded-lg bg-primary-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-600 dark:bg-primary-400 dark:text-gray-950 dark:hover:bg-primary-300 sm:min-h-0"
        >
          <span>Read the article</span>
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </aside>
    </div>
  )
}
