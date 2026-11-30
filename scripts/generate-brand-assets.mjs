import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const ROOT_DIR = process.cwd()
const PUBLIC_DIR = path.join(ROOT_DIR, 'public')
const FAVICONS_DIR = path.join(PUBLIC_DIR, 'static', 'favicons')
const IMAGES_DIR = path.join(PUBLIC_DIR, 'static', 'images')

const INNER_ARTWORK = `
  <path d="M21 26.5 C17.8 21.5 24.2 18.5 21 12.5" stroke="url(#steamGrad)" stroke-width="3" stroke-linecap="round"/>
  <path d="M32.5 26.5 C29.3 21.5 35.7 18.5 32.5 12.5" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
  <path d="M26 12.5 H27.5" stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round"/>
  <circle cx="21" cy="12.5" r="3.4" fill="#bae6fd"/>
  <circle cx="32.5" cy="12.5" r="3.4" fill="#38bdf8"/>
  <circle cx="32.5" cy="12.5" r="1.4" fill="#e0f2fe"/>
  <path d="M14 31.5 H39.5 V45 C39.5 50.8 34.7 54.5 26.75 54.5 C18.8 54.5 14 50.8 14 45 Z" fill="#ffffff"/>
  <path d="M39.5 35.2 H44.8 C47.7 35.2 49.5 37.1 49.5 39.9 V42.8 C49.5 45.6 47.7 47.5 44.8 47.5 H39.5" stroke="#38bdf8" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="20" y="38.5" width="13.5" height="2.8" rx="1.4" fill="#0f233a"/>
  <rect x="22.5" y="44.3" width="8.5" height="2.8" rx="1.4" fill="#0284c7"/>
`

const SHARED_DEFS = `
  <defs>
    <linearGradient id="bgGrad" x1="4" y1="2" x2="60" y2="62" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1e3c5e"/>
      <stop offset="55%" stop-color="#11243b"/>
      <stop offset="100%" stop-color="#08121e"/>
    </linearGradient>
    <radialGradient id="glowGrad" cx="29" cy="26" r="28" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
      <stop offset="65%" stop-color="#0ea5e9" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#08121e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="steamGrad" x1="20" y1="28" x2="35" y2="10" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#bae6fd"/>
    </linearGradient>
  </defs>
`

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
${SHARED_DEFS}
  <rect x="1" y="1" width="62" height="62" rx="15" fill="url(#bgGrad)"/>
  <rect x="1" y="1" width="62" height="62" rx="15" fill="url(#glowGrad)"/>
  <rect x="1.75" y="1.75" width="60.5" height="60.5" rx="14.25" stroke="#38bdf8" stroke-opacity="0.5" stroke-width="1.5"/>
${INNER_ARTWORK}
</svg>
`

const BLEED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512" fill="none">
${SHARED_DEFS}
  <rect x="0" y="0" width="64" height="64" fill="url(#bgGrad)"/>
  <rect x="0" y="0" width="64" height="64" fill="url(#glowGrad)"/>
${INNER_ARTWORK}
</svg>
`

// Scaled into 72% center safe zone for Android adaptive maskable icons
const MASKABLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512" fill="none">
${SHARED_DEFS}
  <rect x="0" y="0" width="64" height="64" fill="url(#bgGrad)"/>
  <rect x="0" y="0" width="64" height="64" fill="url(#glowGrad)"/>
  <g transform="translate(32 32) scale(0.72) translate(-32 -32)">
${INNER_ARTWORK}
  </g>
</svg>
`

// Monochrome silhouette for Safari pinned tab (<link rel="mask-icon">)
const SAFARI_PINNED_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <path d="M21 25 C17.8 20 24.2 17 21 11" stroke="#000000" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M32.5 25 C29.3 20 35.7 17 32.5 11" stroke="#000000" stroke-width="3.6" stroke-linecap="round"/>
  <circle cx="21" cy="10.5" r="3.8" fill="#000000"/>
  <circle cx="32.5" cy="10.5" r="3.8" fill="#000000"/>
  <path fill-rule="evenodd" clip-rule="evenodd" d="M12 30 H41 V45.5 C41 51.8 35.6 56 26.5 56 C17.4 56 12 51.8 12 45.5 V30 Z M20 38.5 C19.2 38.5 18.5 39.2 18.5 40 C18.5 40.8 19.2 41.5 20 41.5 H33 C33.8 41.5 34.5 40.8 34.5 40 C34.5 39.2 33.8 38.5 33 38.5 H20 Z" fill="#000000"/>
  <path d="M41 34.5 H46.5 C49.8 34.5 52 36.8 52 40 V43.2 C52 46.4 49.8 48.5 46.5 48.5 H41" stroke="#000000" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`

function buildWordmarkSvg({ theme }) {
  const isDark = theme === 'dark'
  const titleColor = isDark ? '#f8fafc' : '#0f172a'
  const subtitleColor = isDark ? '#7cc4f0' : '#2970a0'
  const rimStroke = isDark ? '#7cc4f0' : '#2970a0'
  const rimOpacity = isDark ? '0.6' : '0.45'

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 80" width="440" height="80" fill="none">
${SHARED_DEFS}
  <g transform="translate(8 8)">
    <rect x="0" y="0" width="64" height="64" rx="15" fill="url(#bgGrad)"/>
    <rect x="0" y="0" width="64" height="64" rx="15" fill="url(#glowGrad)"/>
${INNER_ARTWORK}
    <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="14.25" stroke="${rimStroke}" stroke-opacity="${rimOpacity}" stroke-width="1.5"/>
  </g>
  <text x="90" y="40" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="28" font-weight="700" letter-spacing="-0.6" fill="${titleColor}">Amit.Brews.Code</text>
  <text x="91" y="61" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="12.5" font-weight="600" letter-spacing="1.4" fill="${subtitleColor}">THINK IN SYSTEMS, NOT SYNTAX</text>
</svg>
`
}

const SOCIAL_BANNER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" fill="none">
  <defs>
    <linearGradient id="bannerBg" x1="0" y1="0" x2="1200" y2="630" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#030712"/>
      <stop offset="55%" stop-color="#0d1117"/>
      <stop offset="100%" stop-color="#111f33"/>
    </linearGradient>
    <radialGradient id="bannerGlow" cx="930" cy="240" r="360" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#0d1117" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bgGrad" x1="4" y1="2" x2="60" y2="62" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1e3c5e"/>
      <stop offset="55%" stop-color="#11243b"/>
      <stop offset="100%" stop-color="#08121e"/>
    </linearGradient>
    <radialGradient id="glowGrad" cx="29" cy="26" r="28" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34"/>
      <stop offset="65%" stop-color="#0ea5e9" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#08121e" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="steamGrad" x1="20" y1="28" x2="35" y2="10" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#bae6fd"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#bannerBg)"/>
  <rect width="1200" height="630" fill="url(#bannerGlow)"/>

  <!-- Subtle architectural grid accents -->
  <path d="M0 156 H1200 M0 474 H1200 M760 0 V630" stroke="#38bdf8" stroke-opacity="0.06" stroke-width="1"/>

  <!-- Top left brand lockup -->
  <g transform="translate(72 64) scale(0.875)">
    <rect x="0" y="0" width="64" height="64" rx="15" fill="url(#bgGrad)"/>
    <rect x="0" y="0" width="64" height="64" rx="15" fill="url(#glowGrad)"/>
${INNER_ARTWORK}
    <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="14.25" stroke="#7cc4f0" stroke-opacity="0.55" stroke-width="1.5"/>
  </g>
  <text x="148" y="102" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="30" font-weight="700" fill="#7cc4f0">Amit.Brews.Code</text>

  <!-- Main headline -->
  <text x="72" y="255" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="60" font-weight="700" letter-spacing="-1.5" fill="#ffffff">Think in systems,</text>
  <text x="72" y="326" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="60" font-weight="700" letter-spacing="-1.5" fill="#ffffff">not syntax.</text>
  <text x="72" y="388" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="26" font-weight="500" fill="#9ca3af">Concepts over code. Ideas over implementations.</text>

  <!-- Right showcase emblem -->
  <g transform="translate(838 156) scale(4.2)">
    <rect x="0" y="0" width="64" height="64" rx="15" fill="url(#bgGrad)"/>
    <rect x="0" y="0" width="64" height="64" rx="15" fill="url(#glowGrad)"/>
${INNER_ARTWORK}
    <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="14.25" stroke="#7cc4f0" stroke-opacity="0.55" stroke-width="1.2"/>
  </g>

  <!-- Topic pills & domain footer -->
  <rect x="72" y="514" width="218" height="44" rx="22" fill="#4aa3df" fill-opacity="0.12" stroke="#4aa3df" stroke-opacity="0.35"/>
  <text x="181" y="543" text-anchor="middle" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="19" font-weight="700" fill="#7cc4f0">Distributed Systems</text>

  <rect x="304" y="514" width="154" height="44" rx="22" fill="#4aa3df" fill-opacity="0.12" stroke="#4aa3df" stroke-opacity="0.35"/>
  <text x="381" y="543" text-anchor="middle" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="19" font-weight="700" fill="#7cc4f0">Architecture</text>

  <rect x="472" y="514" width="184" height="44" rx="22" fill="#4aa3df" fill-opacity="0.12" stroke="#4aa3df" stroke-opacity="0.35"/>
  <text x="564" y="543" text-anchor="middle" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="19" font-weight="700" fill="#7cc4f0">Developer Craft</text>

  <text x="1128" y="544" text-anchor="end" font-family="'Space Grotesk', system-ui, -apple-system, sans-serif" font-size="22" font-weight="500" fill="#6b7280">amitbrewscode.in</text>
</svg>
`

function buildIco(pngBuffers) {
  const count = pngBuffers.length
  const headerSize = 6 + count * 16
  const header = Buffer.alloc(headerSize)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(count, 4)

  let offset = headerSize
  for (let i = 0; i < count; i++) {
    const { size, buf } = pngBuffers[i]
    const entryOffset = 6 + i * 16
    header.writeUInt8(size >= 256 ? 0 : size, entryOffset)
    header.writeUInt8(size >= 256 ? 0 : size, entryOffset + 1)
    header.writeUInt8(0, entryOffset + 2)
    header.writeUInt8(0, entryOffset + 3)
    header.writeUInt16LE(1, entryOffset + 4)
    header.writeUInt16LE(32, entryOffset + 6)
    header.writeUInt32LE(buf.length, entryOffset + 8)
    header.writeUInt32LE(offset, entryOffset + 12)
    offset += buf.length
  }

  return Buffer.concat([header, ...pngBuffers.map((p) => p.buf)])
}

async function renderPng(svg, width, height = width) {
  return sharp(Buffer.from(svg))
    .resize(width, height)
    .png({ compressionLevel: 9, palette: true })
    .toBuffer()
}

async function main() {
  await fs.mkdir(FAVICONS_DIR, { recursive: true })
  await fs.mkdir(IMAGES_DIR, { recursive: true })

  const [
    png512Bleed,
    png180Bleed,
    png512Maskable,
    png512Icon,
    png192Icon,
    png150MsTile,
    png48Icon,
    png32Icon,
    png16Icon,
    socialBannerPng,
  ] = await Promise.all([
    renderPng(BLEED_SVG, 512),
    renderPng(BLEED_SVG, 180),
    renderPng(MASKABLE_SVG, 512),
    renderPng(ICON_SVG, 512),
    renderPng(ICON_SVG, 192),
    renderPng(MASKABLE_SVG, 150),
    renderPng(ICON_SVG, 48),
    renderPng(ICON_SVG, 32),
    renderPng(ICON_SVG, 16),
    renderPng(SOCIAL_BANNER_SVG, 1200, 630),
  ])

  const icoBuf = buildIco([
    { size: 16, buf: png16Icon },
    { size: 32, buf: png32Icon },
    { size: 48, buf: png48Icon },
  ])

  const webManifest = {
    name: 'Amit.Brews.Code',
    short_name: 'Amit.Brews.Code',
    icons: [
      {
        src: '/static/favicons/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/static/favicons/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/static/favicons/android-chrome-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    theme_color: '#0d1117',
    background_color: '#0d1117',
    display: 'standalone',
  }

  const browserConfigXml = `<?xml version="1.0" encoding="utf-8"?>
<browserconfig>
  <msapplication>
    <tile>
      <square150x150logo src="/static/favicons/mstile-150x150.png"/>
      <TileColor>#0d1117</TileColor>
    </tile>
  </msapplication>
</browserconfig>
`

  await Promise.all([
    fs.writeFile(path.join(PUBLIC_DIR, 'favicon.ico'), icoBuf),
    fs.writeFile(path.join(FAVICONS_DIR, 'favicon.ico'), icoBuf),
    fs.writeFile(path.join(FAVICONS_DIR, 'icon.svg'), ICON_SVG),
    fs.writeFile(path.join(FAVICONS_DIR, 'safari-pinned-tab.svg'), SAFARI_PINNED_SVG),
    fs.writeFile(path.join(FAVICONS_DIR, 'favicon-16x16.png'), png16Icon),
    fs.writeFile(path.join(FAVICONS_DIR, 'favicon-32x32.png'), png32Icon),
    fs.writeFile(path.join(FAVICONS_DIR, 'apple-touch-icon.png'), png180Bleed),
    fs.writeFile(path.join(FAVICONS_DIR, 'android-chrome-192x192.png'), png192Icon),
    fs.writeFile(path.join(FAVICONS_DIR, 'android-chrome-512x512.png'), png512Icon),
    fs.writeFile(path.join(FAVICONS_DIR, 'android-chrome-maskable-512x512.png'), png512Maskable),
    fs.writeFile(path.join(FAVICONS_DIR, 'mstile-150x150.png'), png150MsTile),
    fs.writeFile(path.join(FAVICONS_DIR, 'browserconfig.xml'), browserConfigXml),
    fs.writeFile(
      path.join(FAVICONS_DIR, 'site.webmanifest'),
      `${JSON.stringify(webManifest, null, 2)}\n`
    ),
    fs.writeFile(path.join(IMAGES_DIR, 'logo.png'), png512Bleed),
    fs.writeFile(path.join(IMAGES_DIR, 'logo.svg'), ICON_SVG),
    fs.writeFile(
      path.join(IMAGES_DIR, 'logo-wordmark-dark.svg'),
      buildWordmarkSvg({ theme: 'dark' })
    ),
    fs.writeFile(
      path.join(IMAGES_DIR, 'logo-wordmark-light.svg'),
      buildWordmarkSvg({ theme: 'light' })
    ),
    fs.writeFile(path.join(IMAGES_DIR, 'social-banner.png'), socialBannerPng),
  ])

  console.log('Generated all brand assets in public/static/favicons and public/static/images.')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
