import Link from '@/components/Link'

export default function NotFound() {
  return (
    <div className="flex flex-col items-start justify-start py-12 md:mt-20 md:flex-row md:items-center md:justify-center md:space-x-8">
      <div className="pb-6 md:pb-0">
        <h1 className="font-display text-6xl font-extrabold leading-none tracking-tight text-gray-900 dark:border-gray-800 dark:text-gray-100 md:border-r md:border-gray-200 md:pr-8 md:text-8xl">
          404
        </h1>
      </div>
      <div className="max-w-md space-y-4">
        <p className="font-display text-xl font-bold leading-snug text-gray-900 dark:text-gray-100 md:text-2xl">
          This page doesn&apos;t exist.
        </p>
        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400">
          The URL may have moved or been consolidated. Try heading home, browsing all articles, or
          picking a topic.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-500 dark:bg-primary-400 dark:text-gray-950 dark:hover:bg-primary-300 sm:min-h-0"
          >
            Back to home
          </Link>
          <Link
            href="/blog"
            className="inline-flex min-h-[44px] items-center rounded-md border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-primary-500/60 hover:text-primary-600 dark:border-gray-800 dark:text-gray-300 dark:hover:border-primary-400/60 dark:hover:text-primary-400 sm:min-h-0"
          >
            All posts
          </Link>
          <Link
            href="/interactives"
            className="inline-flex min-h-[44px] items-center rounded-md border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-primary-500/60 hover:text-primary-600 dark:border-gray-800 dark:text-gray-300 dark:hover:border-primary-400/60 dark:hover:text-primary-400 sm:min-h-0"
          >
            Interactives
          </Link>
          <Link
            href="/tags"
            className="inline-flex min-h-[44px] items-center rounded-md border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-primary-500/60 hover:text-primary-600 dark:border-gray-800 dark:text-gray-300 dark:hover:border-primary-400/60 dark:hover:text-primary-400 sm:min-h-0"
          >
            Browse tags
          </Link>
        </div>
      </div>
    </div>
  )
}
