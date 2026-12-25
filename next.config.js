const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

const isDev = process.env.NODE_ENV === 'development'

// You might need to insert additional domains in script-src if you are using external services
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' ${isDev ? "'unsafe-eval' " : ''}'unsafe-inline' va.vercel-scripts.com;
  style-src 'self' 'unsafe-inline';
  img-src * blob: data:;
  media-src 'self';
  connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com;
  font-src 'self';
  object-src 'none';
  base-uri 'self';
  frame-src 'none';
  frame-ancestors 'none';
`

const securityHeaders = [
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
  {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy.replace(/\n/g, ''),
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-DNS-Prefetch-Control
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Feature-Policy
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
]

const legacyInteractiveRedirects = [
  { source: '/interactives', destination: '/series', permanent: true },
  {
    source: '/interactives/rate-limiter',
    destination: '/blog/understanding_rate_limiting_algos',
    permanent: true,
  },
  {
    source: '/interactives/http-caching',
    destination: '/blog/http-caching-headers-explained',
    permanent: true,
  },
  {
    source: '/interactives/url-to-page',
    destination: '/blog/what-happens-when-you-type-a-url-in-the-browser',
    permanent: true,
  },
  {
    source: '/interactives/l4-vs-l7-load-balancer',
    destination: '/blog/layer-4-vs-layer-7-load-balancer',
    permanent: true,
  },
  {
    source: '/interactives/tls-readiness',
    destination: '/blog/p256-to-p384-cloud-crypto-shift',
    permanent: true,
  },
  {
    source: '/interactives/cors-preflight',
    destination: '/blog/cors',
    permanent: true,
  },
  {
    source: '/interactives/docker-multi-stage',
    destination: '/blog/smaller-faster-docker-images-node-go',
    permanent: true,
  },
  {
    source: '/interactives/database-picker',
    destination: '/blog/sql-vs-nosql',
    permanent: true,
  },
  {
    source: '/interactives/k8s-networking',
    destination: '/blog/kubernetes-networking-concepts',
    permanent: true,
  },
  {
    source: '/interactives/git-rebase',
    destination: '/blog/git-rebase-and-merge',
    permanent: true,
  },
  {
    source: '/interactives/linux-processes',
    destination: '/blog/linux-process-management',
    permanent: true,
  },
]

/**
 * @type {import('next').NextConfig}
 **/
module.exports = () => {
  return withBundleAnalyzer({
    reactStrictMode: true,
    pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
    images: {
      formats: ['image/avif', 'image/webp'],
    },
    async redirects() {
      return legacyInteractiveRedirects
    },
    async headers() {
      return [
        {
          source: '/(.*)',
          headers: securityHeaders,
        },
      ]
    },
  })
}
