import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'
import { posts as allPosts } from '#site/content'
import { getInteractiveBySlug } from '@/data/interactives'
import siteMetadata from '@/data/siteMetadata'
import { formatTag } from '@/components/Tag'
import { getBrandLogoDataUri, getOgFonts } from '../../og-fonts'

const OG_CACHE_CONTROL = 'public, max-age=86400, s-maxage=31536000, stale-while-revalidate=86400'

export async function GET(req: NextRequest) {
  const interactiveSlug = req.nextUrl.searchParams.get('interactive')?.trim() || ''
  const slug = req.nextUrl.searchParams.get('slug')?.trim() || ''

  const interactive = interactiveSlug ? getInteractiveBySlug(interactiveSlug) : undefined
  const post =
    !interactive && slug ? allPosts.find((p) => p.slug === slug && p.draft !== true) : undefined

  if (!interactive && !post) {
    return new Response('Not found', { status: 404 })
  }

  const [fonts, logoSrc] = await Promise.all([getOgFonts(), getBrandLogoDataUri()])
  const title = interactive ? interactive.title : post!.title
  const summary = interactive ? interactive.description : post!.summary
  const badges = interactive
    ? interactive.highlights.slice(0, 3)
    : (post!.tags ?? []).slice(0, 4).map((tag) => formatTag(tag))
  const topRightLabel = interactive
    ? `Interactive · ${interactive.category}`
    : post!.readingTime?.text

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
        {topRightLabel && (
          <span
            style={{
              fontSize: 21,
              color: interactive ? '#efc084' : '#a8a29e',
              fontWeight: interactive ? 600 : 500,
              backgroundColor: interactive ? 'rgba(222, 155, 82, 0.14)' : 'transparent',
              border: interactive ? '1px solid rgba(222, 155, 82, 0.35)' : 'none',
              padding: interactive ? '6px 14px' : '0',
              borderRadius: interactive ? 8 : 0,
            }}
          >
            {topRightLabel}
          </span>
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
        {summary && (
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.4,
              color: '#a8a29e',
              fontWeight: 500,
            }}
          >
            {summary.length > 140 ? `${summary.slice(0, 137)}...` : summary}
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
          {badges.map((badge) => (
            <span
              key={badge}
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#e7e5e4',
                padding: '6px 14px',
                borderRadius: 6,
                fontSize: 20,
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              {badge}
            </span>
          ))}
        </div>
        <span style={{ fontSize: 22, color: '#78716c', fontWeight: 500, flexShrink: 0 }}>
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
