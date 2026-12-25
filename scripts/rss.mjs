import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs'
import path from 'path'
import GithubSlugger from 'github-slugger'
import siteMetadata from '../data/siteMetadata.js'
import seriesList from '../data/series.json' with { type: 'json' }
import tagData from '../app/tag-data.json' with { type: 'json' }

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  "'": '&#39;',
  '"': '&quot;',
}

const escape = (str) => String(str).replace(/[&<>'"]/g, (ch) => HTML_ESCAPES[ch])

const sortPosts = (posts) =>
  [...posts].sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0))

const generateRssItem = (config, post) => `
  <item>
    <guid isPermaLink="true">${config.siteUrl}/blog/${post.slug}</guid>
    <title>${escape(post.title)}</title>
    <link>${config.siteUrl}/blog/${post.slug}</link>
    ${post.summary ? `<description>${escape(post.summary)}</description>` : ''}
    <pubDate>${new Date(post.date).toUTCString()}</pubDate>
    <author>${escape(config.email)} (${escape(config.author)})</author>
    ${post.tags ? post.tags.map((t) => `<category>${escape(t)}</category>`).join('') : ''}
  </item>
`

const generateRss = (
  config,
  posts,
  {
    page = 'feed.xml',
    title = config.title,
    link = `${config.siteUrl}/blog`,
    description = config.description,
  } = {}
) => `
  <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
      <title>${escape(title)}</title>
      <link>${escape(link)}</link>
      <description>${escape(description)}</description>
      <language>${escape(config.language)}</language>
      <managingEditor>${escape(config.email)} (${escape(config.author)})</managingEditor>
      <webMaster>${escape(config.email)} (${escape(config.author)})</webMaster>
      <lastBuildDate>${new Date(posts[0].date).toUTCString()}</lastBuildDate>
      <atom:link href="${escape(`${config.siteUrl}/${page}`)}" rel="self" type="application/rss+xml"/>
      ${posts.map((post) => generateRssItem(config, post)).join('')}
    </channel>
  </rss>
`

async function generateRSS(config, allPosts, page = 'feed.xml') {
  const publishPosts = allPosts.filter((post) => post.draft !== true)
  if (publishPosts.length > 0) {
    const rss = generateRss(config, sortPosts(publishPosts))
    writeFileSync(`./public/${page}`, rss)
  }

  const tagsRoot = path.join('public', 'tags')
  rmSync(tagsRoot, { recursive: true, force: true })

  if (publishPosts.length > 0) {
    for (const tag of Object.keys(tagData)) {
      const filteredPosts = sortPosts(
        publishPosts.filter((post) => post.tags.map((t) => GithubSlugger.slug(t)).includes(tag))
      )
      if (filteredPosts.length === 0) continue
      const rss = generateRss(config, filteredPosts, {
        page: `tags/${tag}/${page}`,
        title: `${tag} | ${config.title}`,
        link: `${config.siteUrl}/tags/${tag}`,
      })
      const rssPath = path.join(tagsRoot, tag)
      mkdirSync(rssPath, { recursive: true })
      writeFileSync(path.join(rssPath, page), rss)
    }
  }

  const seriesRoot = path.join('public', 'series')
  rmSync(seriesRoot, { recursive: true, force: true })

  if (publishPosts.length > 0) {
    const publishedBySlug = new Map(publishPosts.map((post) => [post.slug, post]))
    for (const series of seriesList) {
      const seriesPosts = sortPosts(
        series.postSlugs.map((postSlug) => publishedBySlug.get(postSlug)).filter(Boolean)
      )
      if (seriesPosts.length === 0) continue
      const rss = generateRss(config, seriesPosts, {
        page: `series/${series.slug}/${page}`,
        title: `${series.title} | ${config.title}`,
        link: `${config.siteUrl}/series/${series.slug}`,
        description: series.description || config.description,
      })
      const rssPath = path.join(seriesRoot, series.slug)
      mkdirSync(rssPath, { recursive: true })
      writeFileSync(path.join(rssPath, page), rss)
    }
  }
}

const rss = () => {
  const allPosts = JSON.parse(readFileSync(path.join(process.cwd(), '.velite/posts.json'), 'utf8'))
  generateRSS(siteMetadata, allPosts)
  console.log('RSS feed generated...')
}

export default rss
