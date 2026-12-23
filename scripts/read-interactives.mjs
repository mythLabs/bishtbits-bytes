import { readFileSync } from 'fs'
import path from 'path'

function readField(block, field) {
  const match = block.match(new RegExp(`\\b${field}:\\s*'((?:\\\\'|[^'])*)'`))
  return match ? match[1].replace(/\\'/g, "'") : ''
}

export function loadInteractives() {
  const source = readFileSync(path.join(process.cwd(), 'data/interactives.ts'), 'utf8')
  const arrayMatch = source.match(/export const INTERACTIVES[^=]*=\s*\[([\s\S]*?)\n\]/)
  if (!arrayMatch) return []

  const blocks = arrayMatch[1].match(/\{[\s\S]*?\n\s*\},?/g) || []
  return blocks
    .map((block) => ({
      slug: readField(block, 'slug'),
      title: readField(block, 'title'),
      category: readField(block, 'category'),
      description: readField(block, 'description'),
      articleSlug: readField(block, 'articleSlug'),
    }))
    .filter((item) => item.slug && item.title)
}
