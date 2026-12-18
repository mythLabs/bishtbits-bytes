import { genPageMetadata } from 'app/seo'
import SimulatorsHub from '@/components/simulators/SimulatorsHub'

export const metadata = genPageMetadata({
  title: 'Interactives',
  description:
    'Hands-on visual explainers, checkers, and playgrounds for rate limiting, HTTP/CDN caching, 2027 TLS readiness, and SQL vs. NoSQL database architecture.',
  canonical: '/interactives',
})

export default function InteractivesPage() {
  return (
    <div className="pb-12">
      <div className="space-y-2 border-b border-gray-200 pb-6 pt-6 dark:border-gray-800">
        <h1 className="font-display text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-5xl md:leading-[1.15]">
          Interactives
        </h1>
        <p className="max-w-2xl text-base leading-7 text-gray-600 dark:text-gray-300 sm:text-lg">
          Explore systems concepts visually—tweak knobs, trigger traffic bursts, step through
          queries, and inspect what happens underneath.
        </p>
      </div>

      <SimulatorsHub />
    </div>
  )
}
