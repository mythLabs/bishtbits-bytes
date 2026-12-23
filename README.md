# Amit.Brews.Code

Personal software engineering blog by [Amit Bisht](https://amitbrewscode.in) covering AI/LLMs, system design, Docker, Kubernetes, Terraform, Linux, Python, security, and networking—plus interactive visual explainers.

Built on the [Tailwind Nextjs Starter Blog](https://github.com/timlrx/tailwind-nextjs-starter-blog) template (v2.1.0).

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack) with React 19
- **Content:** MDX via [Velite](https://velite.js.org/) (GFM, Mermaid, KaTeX, Prism, code titles)
- **Styling:** Tailwind CSS v3
- **Search:** kbar (client-side, indexed from `public/search.json`)
- **Analytics:** Vercel Analytics & Speed Insights
- **Deployment:** Vercel

## Highlights

- **Interactive Labs (`/interactives`):** 11 visual explainers paired with companion blog posts.
- **SEO & Discovery:** Dynamic `/api/og` cards, `BlogPosting` & `BreadcrumbList` JSON-LD, `sitemap.xml`, per-tag RSS feeds, `public/llms.txt` (articles + interactives), IndexNow submission, and edge `404`s (`dynamicParams = false`).
- **Sharing & Reader UX:** One-click LinkedIn, X, native `navigator.share`, and copy-link buttons; reading progress, TOC, focus mode, and theme switcher.
- **Dependency Hygiene:** Grouped weekly Dependabot updates (`.github/dependabot.yml`).

## Getting Started

**Prerequisites:** Node.js 22+ and Yarn 3.6.1 (via Corepack)

```bash
# Install dependencies
yarn install

# Start dev server
yarn dev
```

The site will be available at [http://localhost:3000](http://localhost:3000).

## Commands

| Command               | Description                                                   |
| --------------------- | ------------------------------------------------------------- |
| `yarn dev`            | Start development server (`velite --watch` + `next dev`)      |
| `yarn build`          | Production build + RSS feeds + `llms.txt` (+ IndexNow opt-in) |
| `yarn serve`          | Serve production build                                        |
| `yarn indexnow`       | Submit all published URLs to IndexNow                         |
| `yarn generate:brand` | Regenerate brand/favicon assets                               |
| `yarn lint`           | Lint with ESLint (auto-fix)                                   |
| `yarn analyze`        | Bundle size analysis                                          |

### Environment Variables

- `INDEXNOW_SUBMIT=1` _(Vercel Production)_ — automatically pings `https://api.indexnow.org/indexnow` during `postbuild` using the verification key file in `public/`.
- `INDEXNOW_KEY` _(optional)_ — override the default IndexNow key used by `scripts/indexnow.mjs`.

## Project Structure

```text
.github/
  dependabot.yml        # Weekly grouped dependency updates
app/                    # Next.js App Router pages, sitemap, robots, OG API
components/             # Reusable React components & interactives/
data/
  blog/*.mdx            # Blog posts (MDX)
  authors/*.mdx         # Author profiles
  interactives.ts       # Registry mapping /interactives/[slug] to posts
  siteMetadata.js       # Central site configuration
layouts/                # Post, list, and author layouts
lib/                    # Content sorting, formatting, search & related graph
scripts/                # Post-build scripts (RSS, llms.txt, IndexNow)
velite.config.ts        # Velite schemas, MDX plugins & generated JSON indexes
```

## Writing a Blog Post

Create a new `.mdx` file in `data/blog/` with this frontmatter:

```mdx
---
title: 'Your Post Title'
date: '2026-12-23'
tags: ['ai', 'llm', 'system-design']
draft: false
summary: 'A brief description of the post.'
---

Your content here...
```

**Optional frontmatter fields:** `lastmod`, `images`, `authors`, `canonicalUrl`.

### Drafts

Setting `draft: true` hides a post **everywhere**—in both `yarn dev` and `yarn build`—including routes (`/blog/[...slug]`), listings, tags, related posts, search index, `sitemap.xml`, `/api/og`, RSS feeds, and `llms.txt`.

### Built-in MDX Components

- `<Callout type="note|tip|warning|important" title="...">...</Callout>`
- `<DeepDive title="...">...</DeepDive>` (collapsible section)
- Fenced `mermaid:Diagram Title` blocks (rendered via `<Mermaid />`)

## License

[MIT](LICENSE)
