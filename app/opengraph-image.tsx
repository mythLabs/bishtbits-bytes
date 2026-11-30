import { ImageResponse } from 'next/og'
import siteMetadata from '@/data/siteMetadata'
import { getBrandLogoDataUri, getOgFonts } from './og-fonts'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

const TOPICS = ['Distributed Systems', 'Architecture', 'Developer Craft']

export default async function Image() {
  const [fonts, logoSrc] = await Promise.all([getOgFonts(), getBrandLogoDataUri()])

  return new ImageResponse(
    <div
      style={{
        height: '100%',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: 'linear-gradient(135deg, #030712 0%, #0d1117 55%, #111b27 100%)',
        padding: '64px 72px',
        fontFamily: '"Space Grotesk", system-ui, -apple-system, sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
        <img
          src={logoSrc}
          width={48}
          height={48}
          alt=""
          style={{
            borderRadius: '12px',
            border: '1px solid rgba(124, 196, 240, 0.5)',
          }}
        />
        <span
          style={{
            color: '#7cc4f0',
            fontSize: '28px',
            fontWeight: 700,
            letterSpacing: '-0.02em',
          }}
        >
          {siteMetadata.title}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '980px' }}>
        <div
          style={{
            color: '#ffffff',
            fontSize: '64px',
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
          }}
        >
          Think in systems, not syntax.
        </div>
        <div
          style={{
            color: '#9ca3af',
            fontSize: '28px',
            lineHeight: 1.45,
          }}
        >
          {siteMetadata.description}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          {TOPICS.map((topic) => (
            <div
              key={topic}
              style={{
                color: '#7cc4f0',
                backgroundColor: 'rgba(74, 163, 223, 0.12)',
                border: '1px solid rgba(74, 163, 223, 0.35)',
                borderRadius: '9999px',
                padding: '8px 18px',
                fontSize: '20px',
                fontWeight: 700,
              }}
            >
              {topic}
            </div>
          ))}
        </div>
        <span style={{ color: '#6b7280', fontSize: '22px', fontWeight: 500 }}>
          amitbrewscode.in
        </span>
      </div>
    </div>,
    {
      ...size,
      fonts,
    }
  )
}
