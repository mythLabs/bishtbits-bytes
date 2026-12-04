import { existsSync, readFileSync, writeFileSync } from 'fs'
import GithubSlugger from 'github-slugger'
import imageSize from 'image-size'
import path from 'path'
import readingTime from 'reading-time'
import rehypeKatex from 'rehype-katex'
import rehypePresetMinify from 'rehype-preset-minify'
import rehypePrismPlus from 'rehype-prism-plus'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import { visit } from 'unist-util-visit'
import { defineCollection, defineConfig, s } from 'velite'
import siteMetadata from './data/siteMetadata'
import { buildRelatedGraph } from './lib/related'

const root = process.cwd()
const isProduction = process.env.NODE_ENV === 'production'

export interface TocItem {
  value: string
  url: string
  depth: number
}

interface VeliteTocEntry {
  title: string
  url: string
  items?: VeliteTocEntry[]
}

function buildHeadingMap(raw: string): Map<string, string> {
  const slugger = new GithubSlugger()
  const lines = raw.split(/\r?\n/)
  const headingByUrl = new Map<string, string>()
  let inFence = false
  let fenceChar = ''

  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(```+|~~~+)/)
    if (fenceMatch) {
      const ch = fenceMatch[1][0]
      if (!inFence) {
        inFence = true
        fenceChar = ch
      } else if (ch === fenceChar) {
        inFence = false
      }
      continue
    }
    if (inFence) continue

    const headingMatch = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/)
    if (!headingMatch) continue

    const clean = headingMatch[2]
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/(\*\*|__)(.*?)\1/g, '$2')
      .replace(/(\*|_)(.*?)\1/g, '$2')
      .replace(/<[^>]+>/g, '')
      .trim()
    if (!clean) continue

    headingByUrl.set(`#${slugger.slug(clean)}`, clean)
  }

  return headingByUrl
}

function flattenToc(
  entries: VeliteTocEntry[],
  headingByUrl: Map<string, string>,
  depth = 2
): TocItem[] {
  const result: TocItem[] = []
  for (const entry of entries) {
    result.push({
      value: headingByUrl.get(entry.url) ?? entry.title,
      url: entry.url,
      depth,
    })
    if (entry.items && entry.items.length > 0) {
      result.push(...flattenToc(entry.items, headingByUrl, depth + 1))
    }
  }
  return result
}

interface MdastChild {
  type: string
  url?: string
  alt?: string
  [key: string]: unknown
}

interface MdastParagraph {
  type: string
  children?: MdastChild[]
}

interface MdastCodeNode {
  type: string
  lang?: string | null
  meta?: string | null
  value?: string
  data?: {
    hProperties?: Record<string, unknown>
    [key: string]: unknown
  }
  [key: string]: unknown
}

interface MdastParent {
  children: unknown[]
}

function remarkCodeTitles() {
  return (tree: Parameters<typeof visit>[0]) => {
    visit(tree, 'code', (node, index, parent) => {
      const codeNode = node as MdastCodeNode
      const parentNode = parent as MdastParent | undefined
      if (!parentNode || typeof index !== 'number') return

      const nodeLang = codeNode.lang || ''
      const colonIdx = nodeLang.indexOf(':')
      const baseLang = colonIdx === -1 ? nodeLang : nodeLang.slice(0, colonIdx)

      if (baseLang.toLowerCase() !== 'mermaid') {
        const lineCount = String(codeNode.value ?? '')
          .replace(/\n$/, '')
          .split('\n').length
        const meta = codeNode.meta || ''
        if (lineCount > 3 && !/showlinenumbers/i.test(meta)) {
          codeNode.meta = meta ? `${meta} showLineNumbers` : 'showLineNumbers'
        }
      }

      if (colonIdx === -1) return

      const language = nodeLang.slice(0, colonIdx)
      const title = nodeLang.slice(colonIdx + 1)

      if (language.toLowerCase() === 'mermaid') {
        const fullTitle = [title, codeNode.meta].filter(Boolean).join(' ').trim()
        if (!fullTitle) return
        parentNode.children[index] = {
          type: 'mdxJsxFlowElement',
          name: 'Mermaid',
          attributes: [
            { type: 'mdxJsxAttribute', name: 'title', value: fullTitle },
            { type: 'mdxJsxAttribute', name: 'chart', value: String(codeNode.value ?? '') },
          ],
          children: [],
          data: { _xdmExplicitJsx: true },
        }
        return
      }

      if (!title) return

      codeNode.data = {
        ...codeNode.data,
        hProperties: {
          ...(codeNode.data?.hProperties ?? {}),
          'data-title': title,
        },
      }
      codeNode.lang = language
    })
  }
}

function remarkAllImagesToJsx() {
  return (tree: Parameters<typeof visit>[0]) => {
    visit(
      tree,
      (node) => {
        const para = node as MdastParagraph
        return para.type === 'paragraph' && Boolean(para.children?.some((n) => n.type === 'image'))
      },
      (node) => {
        const para = node as MdastParagraph
        if (!para.children) return
        let converted = false
        para.children = para.children.map((child) => {
          if (child.type !== 'image' || typeof child.url !== 'string') return child
          const relativeUrl = child.url.startsWith('/') ? child.url.slice(1) : child.url
          const imagePath = path.join(root, 'public', relativeUrl)
          if (!child.url.startsWith('/') || !existsSync(imagePath)) return child

          const dimensions = imageSize(readFileSync(imagePath))
          if (!dimensions.width || !dimensions.height) return child
          converted = true
          return {
            type: 'mdxJsxFlowElement',
            name: 'Image',
            attributes: [
              { type: 'mdxJsxAttribute', name: 'alt', value: child.alt ?? '' },
              { type: 'mdxJsxAttribute', name: 'src', value: child.url },
              { type: 'mdxJsxAttribute', name: 'width', value: dimensions.width },
              { type: 'mdxJsxAttribute', name: 'height', value: dimensions.height },
            ],
          }
        })
        if (converted) {
          para.type = 'div'
        }
      }
    )
  }
}

const posts = defineCollection({
  name: 'Post',
  pattern: 'blog/**/*.mdx',
  schema: s
    .object({
      title: s.string(),
      date: s.isodate(),
      tags: s.array(s.string()).default([]),
      lastmod: s.isodate().optional(),
      draft: s.boolean().optional(),
      summary: s.string().optional(),
      images: s.union([s.string(), s.array(s.string())]).optional(),
      authors: s.array(s.string()).optional(),
      layout: s.string().optional(),
      canonicalUrl: s.string().optional(),
      body: s.mdx(),
      tocTree: s.toc(),
      rawPath: s.path(),
      raw: s.raw(),
    })
    .transform((data) => {
      const { rawPath, raw, tocTree, ...rest } = data
      const slug = rawPath.replace(/^blog\//, '')
      const postPath = rawPath
      const filePath = `${rawPath}.mdx`
      const toc = flattenToc(tocTree, buildHeadingMap(raw))
      const rt = readingTime(raw)

      return {
        ...rest,
        slug,
        path: postPath,
        filePath,
        toc,
        readingTime: rt,
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: rest.title,
          datePublished: rest.date,
          dateModified: rest.lastmod || rest.date,
          description: rest.summary,
          image: rest.images
            ? Array.isArray(rest.images)
              ? rest.images[0]
              : rest.images
            : siteMetadata.socialBanner,
          url: `${siteMetadata.siteUrl}/${postPath}`,
        },
      }
    }),
})

const authors = defineCollection({
  name: 'Author',
  pattern: 'authors/**/*.mdx',
  schema: s
    .object({
      name: s.string(),
      avatar: s.string().optional(),
      occupation: s.string().optional(),
      company: s.string().optional(),
      email: s.string().optional(),
      twitter: s.string().optional(),
      linkedin: s.string().optional(),
      github: s.string().optional(),
      layout: s.string().optional(),
      body: s.mdx(),
      rawPath: s.path(),
    })
    .transform((data) => {
      const { rawPath, ...rest } = data
      return {
        ...rest,
        slug: rawPath.replace(/^authors\//, ''),
        path: rawPath,
        filePath: `${rawPath}.mdx`,
      }
    }),
})

export default defineConfig({
  root: 'data',
  output: {
    data: '.velite',
    assets: 'public/static',
    base: '/static/',
    name: '[name]-[hash:6].[ext]',
    clean: false,
  },
  collections: { posts, authors },
  mdx: {
    remarkPlugins: [remarkGfm, remarkCodeTitles, remarkMath, remarkAllImagesToJsx],
    rehypePlugins: [
      rehypeSlug,
      rehypeKatex,
      [rehypePrismPlus, { defaultLanguage: 'js', ignoreMissing: true }],
      rehypePresetMinify,
    ],
  },
  prepare: ({ posts: allPosts }) => {
    const publishedPosts = allPosts.filter((file) => !isProduction || file.draft !== true)

    const tagCount: Record<string, number> = {}
    for (const file of publishedPosts) {
      if (file.tags) {
        for (const tag of file.tags) {
          const formattedTag = GithubSlugger.slug(tag)
          tagCount[formattedTag] = (tagCount[formattedTag] || 0) + 1
        }
      }
    }
    writeFileSync('./app/tag-data.json', JSON.stringify(tagCount))

    const relatedGraph = buildRelatedGraph(publishedPosts, 3)
    writeFileSync('./app/related-data.json', JSON.stringify(relatedGraph, null, 2))

    if (
      siteMetadata?.search?.provider === 'kbar' &&
      siteMetadata.search.kbarConfig.searchDocumentsPath
    ) {
      const sorted = [...publishedPosts]
        .sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0))
        .map((post) => ({
          path: post.path,
          date: post.date,
          lastmod: post.lastmod,
          title: post.title,
          summary: post.summary,
          tags: post.tags,
          headings: post.toc.map((t) => t.value),
          readingTime: post.readingTime?.text ? { text: post.readingTime.text } : undefined,
        }))

      writeFileSync(
        `public/${siteMetadata.search.kbarConfig.searchDocumentsPath}`,
        JSON.stringify(sorted)
      )
      console.log('Local search index generated...')
    }
  },
})
