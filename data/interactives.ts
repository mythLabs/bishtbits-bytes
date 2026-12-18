export type InteractiveCategory =
  'Networking & Edge' | 'Security & TLS' | 'Containers & Data' | 'Git & Linux'

export interface InteractiveMeta {
  slug:
    | 'rate-limiter'
    | 'http-caching'
    | 'tls-readiness'
    | 'database-picker'
    | 'cors-preflight'
    | 'docker-multi-stage'
    | 'l4-vs-l7-load-balancer'
    | 'url-to-page'
    | 'git-rebase'
    | 'k8s-networking'
    | 'linux-processes'
  title: string
  shortTitle: string
  category: InteractiveCategory
  description: string
  highlights: string[]
  articleSlug: string
  articleTitle: string
  relatedArticleSlugs?: string[]
}

export const INTERACTIVES: InteractiveMeta[] = [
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
    slug: 'url-to-page',
    title: 'URL-to-Page Request Waterfall',
    shortTitle: 'URL Waterfall',
    category: 'Networking & Edge',
    description:
      'Step through what happens from typing a URL to first render—DNS, TCP, TLS, HTTP, and origin latency—with cold vs. warm cache toggles.',
    highlights: ['Cold vs. warm caches', 'HTTP/2 vs. HTTP/3 (QUIC)', 'Latency waterfall bars'],
    articleSlug: 'what-happens-when-you-type-a-url-in-the-browser',
    articleTitle: 'What Happens When You Type a URL in the Browser?',
  },
  {
    slug: 'l4-vs-l7-load-balancer',
    title: 'Layer 4 vs. Layer 7 Load Balancer',
    shortTitle: 'L4 vs. L7 LB',
    category: 'Networking & Edge',
    description:
      'Send API, static, and WebSocket traffic through an L4 or L7 load balancer to compare raw TCP pass-through with path, header, and TLS routing.',
    highlights: ['Path & header routing', 'TLS termination toggle', 'Backend pool inspector'],
    articleSlug: 'layer-4-vs-layer-7-load-balancer',
    articleTitle: 'Layer 4 vs. Layer 7 Load Balancers',
  },
  {
    slug: 'tls-readiness',
    title: '2027 TLS Chain & Time-Machine',
    shortTitle: '2027 TLS Lab',
    category: 'Security & TLS',
    description:
      'Click Root, Intermediate, and Leaf keys to swap P-256 / P-384 / RSA, then jump across Jan–Mar 2027 dates to see what breaks first.',
    highlights: [
      'Real AWS, Google & LE presets',
      'Jan / Feb / Mar 2027 dates',
      'Hybrid PQC toggle',
    ],
    articleSlug: 'p256-to-p384-cloud-crypto-shift',
    articleTitle: 'Goodbye P-256: Why Cloud Providers Are Moving to P-384 and Post-Quantum TLS',
  },
  {
    slug: 'cors-preflight',
    title: 'CORS Preflight Explorer',
    shortTitle: 'CORS Explorer',
    category: 'Security & TLS',
    description:
      'Toggle Origin, HTTP method, custom headers, and server response headers to see when browsers send OPTIONS preflight—and why requests get blocked.',
    highlights: ['Simple vs. preflighted rules', 'Credentials + wildcard trap', 'Live header diff'],
    articleSlug: 'cors',
    articleTitle: 'Understanding CORS: Cross-Origin Resource Sharing',
  },
  {
    slug: 'docker-multi-stage',
    title: 'Docker Multi-Stage Layer Visualizer',
    shortTitle: 'Docker Layers',
    category: 'Containers & Data',
    description:
      'Switch between single-stage, slim, multi-stage, and distroless/scratch builds for Node.js and Go to see which layers ship—and which get discarded.',
    highlights: ['Node.js & Go comparisons', 'Discarded vs. shipped layers', 'Attack surface view'],
    articleSlug: 'smaller-faster-docker-images-node-go',
    articleTitle: 'Smaller, Faster Docker Images for Node.js and Go',
    relatedArticleSlugs: ['Multi-stage-docker-builds'],
  },
  {
    slug: 'database-picker',
    title: 'SQL vs. NoSQL Query Racer',
    shortTitle: 'SQL vs. NoSQL',
    category: 'Containers & Data',
    description:
      'Race real workloads—bank transfers, 4-hop fraud rings, 100k RPS sessions, and IoT writes—step by step to see why each engine wins.',
    highlights: [
      'Side-by-side step tracer',
      '5 real-world failure modes',
      'Links to 30+ blog cases',
    ],
    articleSlug: 'sql-vs-nosql',
    articleTitle: 'SQL vs. NoSQL: 30+ Real-World Use Cases',
  },
  {
    slug: 'k8s-networking',
    title: 'Kubernetes Networking Packet Tracer',
    shortTitle: 'K8s Networking',
    category: 'Networking & Edge',
    description:
      'Trace traffic through Gateway API (HTTPRoute), Istio Ambient mode (ztunnel + optional Waypoint), NodePort, ClusterIP, and flat CNI routing.',
    highlights: ['Gateway API & HTTPRoute', 'Istio Ambient (ztunnel)', 'Cluster vs. Local SNAT'],
    articleSlug: 'kubernetes-networking-concepts',
    articleTitle: 'Kubernetes Networking Concepts',
  },
  {
    slug: 'git-rebase',
    title: 'Git Rebase vs. Merge Visualizer',
    shortTitle: 'Git Rebase',
    category: 'Git & Linux',
    description:
      'Compare merge commits, rebased linear history, and squash merges on a visual commit graph to see how SHAs and branches change.',
    highlights: [
      'Visual SVG commit graph',
      'Rewritten SHA callouts',
      'Merge vs. rebase vs. squash',
    ],
    articleSlug: 'git-rebase-and-merge',
    articleTitle: 'Git Rebase and Merge',
  },
  {
    slug: 'linux-processes',
    title: 'Linux Process States & Signals',
    shortTitle: 'Linux Signals',
    category: 'Git & Linux',
    description:
      'Send SIGSTOP, SIGCONT, SIGTERM, and SIGKILL to a live PID and watch R, S, D, T, and Z (zombie) transitions—including why SIGKILL waits on state D.',
    highlights: ['R, S, D, T & Z states', 'Zombie reaping via wait()', 'Live signal trace log'],
    articleSlug: 'linux-process-management',
    articleTitle: 'Linux Process Management',
    relatedArticleSlugs: ['mastering-linux-services'],
  },
]

export function getInteractiveBySlug(slug: string): InteractiveMeta | undefined {
  return INTERACTIVES.find((item) => item.slug === slug)
}

export function getInteractiveForPost(slugOrPath: string): InteractiveMeta | undefined {
  const normalized = slugOrPath.replace(/^\/+/, '').replace(/^blog\//, '')
  return INTERACTIVES.find(
    (item) =>
      item.articleSlug === normalized || item.relatedArticleSlugs?.includes(normalized) === true
  )
}
