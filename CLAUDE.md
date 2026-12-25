# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal blog ("Amit.Brews.Code") built on the Tailwind Nextjs Starter Blog template (v2.1.0). Static site covering Docker, Kubernetes, Terraform, Linux, Python, networking, and system design topics.

**Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, MDX via Velite, Tailwind CSS v3, deployed on Vercel.

## Commands

- **Dev server:** `yarn dev` (runs `velite --watch` alongside `next dev`)
- **Build:** `yarn build` (runs `velite` + `next build` + `scripts/postbuild.mjs` for RSS generation)
- **Serve production:** `yarn serve`
- **Lint:** `yarn lint` (ESLint with `--fix` across `app/`, `components/`, `layouts/`, `lib/`, `scripts/`, and `velite.config.ts`)
- **Bundle analysis:** `yarn analyze`

Package manager is **Yarn 3.6.1** (Berry, node-modules linker).

## Architecture

- **`app/`** — Next.js App Router pages. No `pages/` directory.
- **`data/blog/*.mdx`** — Blog posts processed by Velite into typed TypeScript objects in `.velite/` at build time.
- **`data/siteMetadata.js`** — Central site config (URL, search via kbar).
- **`data/series.ts`** — Registry defining curated `/series/[slug]` learning paths and ordered post sequences.
- **`velite.config.ts`** — Defines `posts` and `authors` collections, remark/rehype plugin pipeline (GFM, code titles, KaTeX, Prism, multi-image JSX), and generates `app/tag-data.json`, `app/related-data.json`, and `public/search.json`.
- **`lib/content.ts` & `lib/related.ts`** — Post sorting, `coreContent` / `allCoreContent`, date formatting, and the inverted-index article relation graph builder.
- **`layouts/`** — Blog post and list layout templates (`PostLayout`, `ListLayoutWithTags`, `AuthorLayout`).
- **`components/`** — Reusable React components (`Header`, `Footer`, `MDXContent`, `MDXComponents`, `SearchProvider`, `Mermaid`, `CodeBlock`, `Lightbox`, `SeriesHub`, `SeriesBadge`).
- **`scripts/rss.mjs`** — Generates RSS feeds (main + per-tag) during post-build from `.velite/posts.json`.

## Path Aliases (tsconfig)

- `@/components/*`, `@/data/*`, `@/layouts/*`, `@/lib/*`, `@/css/*`, `#site/content`

## Code Style

- **Prettier:** No semicolons, single quotes, 100 char width, `prettier-plugin-tailwindcss` for class sorting.
- **ESLint:** Extends `eslint-config-next`, `@typescript-eslint/no-unused-vars: error`, prettier recommended.
- **Pre-commit hook:** Husky + lint-staged runs ESLint fix and Prettier on staged files.

## Adding a Blog Post

Create a new `.mdx` file in `data/blog/`. Frontmatter fields: `title`, `date`, `tags`, `draft`, `summary`. The `images` field takes an array of paths relative to `public/static/images/`.

## Content Security Policy

`next.config.js` defines strict CSP headers (`connect-src` allows Vercel Analytics endpoints, `unsafe-eval` is restricted to dev). When adding new external resources, update the CSP directives there.
