import { readFileSync } from 'fs'
import path from 'path'
import siteMetadata from '../data/siteMetadata.js'
import { loadInteractives } from './read-interactives.mjs'

const INDEXNOW_KEY = process.env.INDEXNOW_KEY || 'dc56809cac88941439508630ab337e4d'
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

export default async function submitIndexNow() {
  const siteUrl = siteMetadata.siteUrl.replace(/\/+$/, '')
  const host = new URL(siteUrl).host

  const allPosts = JSON.parse(readFileSync(path.join(process.cwd(), '.velite/posts.json'), 'utf8'))
  const publishedUrls = allPosts
    .filter((post) => post.draft !== true)
    .map((post) => `${siteUrl}/${post.path}`)
  const interactiveUrls = loadInteractives().map((item) => `${siteUrl}/interactives/${item.slug}`)

  const urlList = [
    siteUrl,
    `${siteUrl}/blog`,
    `${siteUrl}/interactives`,
    `${siteUrl}/tags`,
    `${siteUrl}/about`,
    ...interactiveUrls,
    ...publishedUrls,
  ]

  const payload = {
    host,
    key: INDEXNOW_KEY,
    keyLocation: `${siteUrl}/${INDEXNOW_KEY}.txt`,
    urlList,
  }

  const res = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    throw new Error(`IndexNow submission failed: ${res.status} ${res.statusText}`)
  }

  console.log(`IndexNow submitted ${urlList.length} URLs (status ${res.status}).`)
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)

if (isDirectRun) {
  submitIndexNow().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
