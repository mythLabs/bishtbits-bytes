import Link from 'next/link'
import { slug } from 'github-slugger'

interface Props {
  text: string
}

export function formatTag(text: string): string {
  const words = text.split(/[-\s]+/).filter(Boolean)
  if (words.length === 0) return text
  const joined = words.map((word) => word.toLowerCase()).join(' ')
  return joined.replace(
    /^([^a-zA-Z]*)([a-zA-Z])/,
    (_, prefix, letter) => prefix + letter.toUpperCase()
  )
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
