export type SimulatorCategory = 'Networking & Edge' | 'Security & TLS' | 'Databases & Scale'

export interface SimulatorMeta {
  slug: 'rate-limiter' | 'http-caching' | 'tls-readiness' | 'database-picker'
  title: string
  shortTitle: string
  category: SimulatorCategory
  description: string
  highlights: string[]
  articleSlug: string
  articleTitle: string
}

export const SIMULATORS: SimulatorMeta[] = [
  {
    slug: 'rate-limiter',
    title: 'Rate Limiter Visualizer',
    shortTitle: 'Rate Limiter',
    category: 'Networking & Edge',
    description:
      'Watch tokens drop into a bucket, trigger the classic Fixed Window boundary bug, and compare how 4 rate-limiting algorithms handle bursts.',
    highlights: [
      'Visual bucket & queue slots',
      'Fixed-window boundary trap',
      'Live 200 / 429 stream',
    ],
    articleSlug: 'understanding_rate_limiting_algos',
    articleTitle: 'Understanding Rate Limiting Algorithms',
  },
  {
    slug: 'http-caching',
    title: 'HTTP Cache & CDN Pipeline',
    shortTitle: 'HTTP Caching',
    category: 'Networking & Edge',
    description:
      'Watch requests travel across Browser → CDN → Origin with live TTL bars, 304 ETag revalidation, and simulated time travel.',
    highlights: ['Animated 3-hop path', 'Live TTL freshness bars', '304 ETag revalidation'],
    articleSlug: 'http-caching-headers-explained',
    articleTitle: 'HTTP Caching Headers Explained',
  },
  {
    slug: 'tls-readiness',
    title: '2027 TLS Chain & Time-Machine',
    shortTitle: '2027 TLS Lab',
    category: 'Security & TLS',
    description:
      'Swap keys on Root, Intermediate, and Leaf certificates, travel forward to Feb/Mar 2027, and watch browsers, Windows, and IoT react.',
    highlights: ['Passport & stamp chain', 'Feb 23 vs. Mar 15 time machine', 'Hybrid PQC toggle'],
    articleSlug: 'p256-to-p384-cloud-crypto-shift',
    articleTitle: 'Goodbye P-256: Why Cloud Providers Are Moving to P-384 and Post-Quantum TLS',
  },
  {
    slug: 'database-picker',
    title: 'SQL vs. NoSQL Query Racer',
    shortTitle: 'SQL vs. NoSQL Lab',
    category: 'Databases & Scale',
    description:
      'Step through real workloads—bank transfers, 4-hop fraud rings, 100k RPS sessions, and IoT streams—to see why SQL or NoSQL wins.',
    highlights: ['Step-by-step query race', 'Crash & hop visualizers', 'Real latency trade-offs'],
    articleSlug: 'sql-vs-nosql',
    articleTitle: 'SQL vs. NoSQL: Trade-Offs and 30 Real-World Use Cases',
  },
]

export function getSimulatorBySlug(slug: string): SimulatorMeta | undefined {
  return SIMULATORS.find((item) => item.slug === slug)
}

export function getSimulatorForPost(slugOrPath: string): SimulatorMeta | undefined {
  const normalized = slugOrPath.replace(/^\/+/, '').replace(/^blog\//, '')
  return SIMULATORS.find((item) => item.articleSlug === normalized)
}
