import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'
import { allBlogs } from 'contentlayer2/generated'
import siteMetadata from '@/data/siteMetadata'

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug') || ''
  const post = allBlogs.find((p) => p.slug === slug)

  const title = post?.title ?? siteMetadata.title
  const tags = (post?.tags ?? []).slice(0, 4)
  const readingTime = post?.readingTime?.text

  return new ImageResponse(
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#030712',
        color: '#f3f4f6',
        padding: '64px 72px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 28,
          color: '#4aa3df',
          fontWeight: 700,
        }}
      >
        <span>{siteMetadata.headerTitle}</span>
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
            fontSize: title.length > 55 ? 48 : 58,
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: '#ffffff',
          }}
        >
          {title}
        </div>
        {post?.summary && (
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.4,
              color: '#9ca3af',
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
        }}
      >
        <div style={{ display: 'flex', gap: '12px' }}>
          {tags.map((tag) => (
            <span
              key={tag}
              style={{
                backgroundColor: 'rgba(74, 163, 223, 0.14)',
                color: '#7cc4f0',
                padding: '8px 18px',
                borderRadius: 9999,
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
        <span style={{ fontSize: 22, color: '#6b7280' }}>amitbrewscode.in</span>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
    }
  )
}
