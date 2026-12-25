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
  nginx: 'Nginx',
}

const ACRONYM_WORDS: Record<string, string> = {
  ai: 'AI',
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
  llm: 'LLM',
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
      className="inline-flex items-center rounded bg-gray-100 px-2.5 py-1 font-mono text-xs font-medium text-gray-700 transition-colors hover:bg-primary-500/10 hover:text-primary-600 dark:bg-gray-800/80 dark:text-gray-300 dark:hover:bg-primary-500/15 dark:hover:text-primary-400 sm:px-2 sm:py-0.5"
    >
      {formatTag(text)}
    </Link>
  )
}

export default Tag
