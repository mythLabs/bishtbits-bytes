import { readFileSync, writeFileSync } from 'fs'
import path from 'path'
import siteMetadata from '../data/siteMetadata.js'

function sortByDateDesc(posts) {
  return [...posts].sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0))
}

export default function generateLlmsTxt() {
  const allPosts = JSON.parse(readFileSync(path.join(process.cwd(), '.velite/posts.json'), 'utf8'))
  const published = sortByDateDesc(allPosts.filter((post) => post.draft !== true))

  const lines = [
    `# ${siteMetadata.title}`,
    '',
    `> ${siteMetadata.description}`,
    '',
    `- Author: ${siteMetadata.author}`,
    `- Website: ${siteMetadata.siteUrl}`,
    `- RSS: ${siteMetadata.siteUrl}/feed.xml`,
    `- Topics: ${siteMetadata.siteUrl}/tags`,
    '',
    '## Articles',
    '',
  ]

  for (const post of published) {
    const date = String(post.date || '').split('T')[0]
    const tags = Array.isArray(post.tags) && post.tags.length > 0 ? post.tags.join(', ') : ''
    const meta = [date, tags].filter(Boolean).join(' · ')
    const summary = post.summary ? `: ${post.summary}` : ''
    lines.push(`- [${post.title}](${siteMetadata.siteUrl}/blog/${post.slug}) (${meta})${summary}`)
  }

  lines.push('')
  writeFileSync(path.join(process.cwd(), 'public/llms.txt'), lines.join('\n'))
  console.log('llms.txt generated...')
}
