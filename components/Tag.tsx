import Link from 'next/link'
import { slug } from 'github-slugger'

interface Props {
  text: string
}

const EXACT_TAG_LABELS: Record<string, string> = {
  'net-core': '.NET Core',
  nodejs: 'Node.js',
  pypi: 'PyPI',
  bestpractices: 'Best practices',
  loadtesting: 'Load testing',
  nginx: 'NGINX',
}

const ACRONYM_WORDS: Record<string, string> = {
  api: 'API',
  avtl: 'AVTL',
  aws: 'AWS',
  awk: 'AWK',
  cli: 'CLI',
  cors: 'CORS',
  dns: 'DNS',
  ecr: 'ECR',
  eks: 'EKS',
  http: 'HTTP',
  https: 'HTTPS',
  pip: 'pip',
  ssl: 'SSL',
  sso: 'SSO',
  tcp: 'TCP',
  tls: 'TLS',
}

export function formatTag(text: string): string {
  const normalized = slug(text)
  if (EXACT_TAG_LABELS[normalized]) {
    return EXACT_TAG_LABELS[normalized]
  }

  const words = text.split(/[-\s]+/).filter(Boolean)
  if (words.length === 0) return text

  const formatted = words.map((word, index) => {
    const lower = word.toLowerCase()
    if (ACRONYM_WORDS[lower]) {
      return ACRONYM_WORDS[lower]
    }
    if (index === 0) {
      return lower.replace(/^([^a-zA-Z]*)([a-zA-Z])/, (_, prefix, letter) => {
        return prefix + letter.toUpperCase()
      })
    }
    return lower
  })

  return formatted.join(' ')
}

const Tag = ({ text }: Props) => {
  return (
    <Link
      href={`/tags/${slug(text)}`}
      className="rounded-full bg-primary-500/10 px-2.5 py-0.5 text-xs font-medium text-primary-600 transition-colors hover:bg-primary-500/20 dark:text-primary-400"
    >
      {formatTag(text)}
    </Link>
  )
}

export default Tag
