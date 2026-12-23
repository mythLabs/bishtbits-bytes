# Amit.Brews.Code

Personal software engineering blog by [Amit Bisht](https://amitbrewscode.in) covering Docker, Kubernetes, Terraform, Linux, Python, networking, security, system design, and AI/LLMs—paired with interactive visual explainers at [`/interactives`](https://amitbrewscode.in/interactives).

Built on the [Tailwind Nextjs Starter Blog](https://github.com/timlrx/tailwind-nextjs-starter-blog) template (v2.1.0).

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack) with React 19 and TypeScript
- **Content:** MDX via [Velite](https://velite.js.org/) (GFM, code titles, Prism, KaTeX, Mermaid)
- **Styling:** Tailwind CSS v3
- **Search:** kbar (client-side)
- **Analytics:** Vercel Analytics & Speed Insights
- **Deployment:** Vercel

## Getting Started

**Prerequisites:** Node.js 22+ and Yarn 3.6.1 (via Corepack)

```bash
# Install dependencies
yarn install

# Start dev server (Velite watch + Next.js)
yarn dev
```

The site will be available at [http://localhost:3000](http://localhost:3000).

## Commands

| Command               | Description                                                                 |
| --------------------- | --------------------------------------------------------------------------- |
| `yarn dev`            | Start development server with Velite watch mode                             |
| `yarn build`          | Production build + RSS feeds + `llms.txt` (and IndexNow if enabled)         |
| `yarn serve`          | Serve production build                                                      |
| `yarn lint`           | Lint with ESLint (auto-fix)                                                 |
| `yarn analyze`        | Bundle size analysis                                                        |
| `yarn generate:brand` | Regenerate brand assets (favicons, wordmarks, social banner)                |
| `yarn indexnow`       | Submit all published URLs to IndexNow (`https://api.indexnow.org/indexnow`) |

## Project Structure

```
.github/
  dependabot.yml        # Weekly grouped npm/yarn dependency update PRs
app/                    # Next.js App Router pages, OG image API, sitemap, robots
data/
  blog/*.mdx            # Blog posts (MDX)
  authors/*.mdx         # Author profiles
  interactives.ts       # Registry mapping /interactives/[slug] labs to posts
  siteMetadata.js       # Site configuration
components/             # Reusable React components & interactive visualizers
layouts/                # Blog post and list layout templates
lib/                    # Content, search, and related-post graph utilities
public/                 # Static assets, generated feeds/search/llms.txt, IndexNow key
scripts/                # Post-build scripts (RSS, llms.txt, IndexNow, brand assets)
velite.config.ts        # Velite collections, schemas, and MDX plugin pipeline
```

## Writing a Blog Post

Create a new `.mdx` file in `data/blog/` with this frontmatter:

```mdx
---
title: 'Your Post Title'
date: '2026-12-23'
tags: ['docker', 'kubernetes']
draft: false
summary: 'A brief description of the post.'
---

Your content here...
```

**Optional frontmatter fields:** `lastmod`, `images`, `authors`, `canonicalUrl`.

**Drafts:** Setting `draft: true` hides a post everywhere—in both `yarn dev` and `yarn build`—including routes (returns `404`), lists, tags, search, `sitemap.xml`, RSS feeds, `llms.txt`, and `/api/og`. Temporarily set `draft: false` to preview locally.

**Built-in MDX helpers:** `<Callout type="note|tip|warning|important">`, `<DeepDive title="...">`, titled Mermaid blocks (` ```mermaid:Title `), titled code blocks (` ```ts:path/to/file.ts `), and KaTeX math (`$...$` / `$$...$$`).

## SEO, Feeds & Automation

- **Edge 404s:** Dynamic routes for posts, tags, and interactives export `dynamicParams = false` so unknown or draft URLs return a true `404` instead of a soft-404.
- **Dynamic OG cards:** `/api/og?slug=...` and `/api/og?interactive=...` generate 1200×630 social preview images.
- **Feeds & AI discovery:** `yarn build` generates `public/feed.xml`, per-tag RSS feeds, `public/search.json`, and `public/llms.txt` (including all interactives and published articles).
- **IndexNow (opt-in):** Set `INDEXNOW_SUBMIT=1` in Vercel **Production** environment variables to ping IndexNow automatically on deploy (using the verification key in `public/`), or run `yarn indexnow` manually after deploying.
- **Tag indexing:** Tag pages with fewer than 2 published posts are marked `noindex, follow` and omitted from `sitemap.xml` automatically.
- **Dependency updates:** `.github/dependabot.yml` opens grouped weekly PRs for minor/patch updates.

## License

[MIT](LICENSE)
