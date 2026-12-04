import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'
import { posts as allPosts } from '#site/content'
import siteMetadata from '@/data/siteMetadata'
import { formatTag } from '@/components/Tag'
import { getBrandLogoDataUri, getOgFonts } from '../../og-fonts'

const OG_CACHE_CONTROL = 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400'

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug')?.trim() || ''
  const post = slug ? allPosts.find((p) => p.slug === slug && p.draft !== true) : undefined

  if (!post) {
    return new Response('Post not found', { status: 404 })
  }

  const [fonts, logoSrc] = await Promise.all([getOgFonts(), getBrandLogoDataUri()])
  const title = post.title
  const tags = (post.tags ?? []).slice(0, 4)
  const readingTime = post.readingTime?.text

  return new ImageResponse(
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#141210',
        color: '#f5f5f4',
        padding: '64px 72px',
        fontFamily: '"Space Grotesk", system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 28,
          color: '#efc084',
          fontWeight: 700,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoSrc}
            width={44}
            height={44}
            alt=""
            style={{
              borderRadius: '11px',
              border: '1px solid rgba(222, 155, 82, 0.45)',
            }}
          />
          <span>{siteMetadata.headerTitle}</span>
        </div>
        {readingTime && (
          <span style={{ fontSize: 22, color: '#9ca3af', fontWeight: 500 }}>{readingTime}</span>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div
          style={{
            fontSize: title.length > 75 ? 42 : title.length > 55 ? 48 : 58,
            fontWeight: 700,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: '#ffffff',
          }}
        >
          {title}
        </div>
        {post.summary && (
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.4,
              color: '#9ca3af',
              fontWeight: 500,
            }}
          >
            {post.summary.length > 140 ? `${post.summary.slice(0, 137)}...` : post.summary}
          </div>
        )}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', overflow: 'hidden' }}>
          {tags.map((tag) => (
            <span
              key={tag}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#d1d5db',
                padding: '6px 14px',
                borderRadius: 6,
                fontSize: 20,
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              {formatTag(tag)}
            </span>
          ))}
        </div>
        <span style={{ fontSize: 22, color: '#6b7280', fontWeight: 500, flexShrink: 0 }}>
          amitbrewscode.in
        </span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts,
      headers: {
        'Cache-Control': OG_CACHE_CONTROL,
      },
    }
  )
}
