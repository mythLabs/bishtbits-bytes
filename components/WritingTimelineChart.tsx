'use client'

import { useId, useState } from 'react'

export interface YearStat {
  year: string
  count: number
  cumulative: number
}

interface WritingTimelineChartProps {
  stats: YearStat[]
  totalCount: number
  selectedYear: string
  onSelectYear: (year: string) => void
}

type ChartMode = 'cumulative' | 'yearly'

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i]
    const p1 = points[i + 1]
    const midX = (p0.x + p1.x) / 2
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`
  }
  return d
}

export default function WritingTimelineChart({
  stats,
  totalCount,
  selectedYear,
  onSelectYear,
}: WritingTimelineChartProps) {
  const gradId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [mode, setMode] = useState<ChartMode>('cumulative')

  if (stats.length < 2) return null

  const maxVal =
    mode === 'cumulative'
      ? Math.max(1, stats[stats.length - 1].cumulative)
      : Math.max(1, ...stats.map((s) => s.count))

  const points = stats.map((item, index) => {
    const val = mode === 'cumulative' ? item.cumulative : item.count
    const x = stats.length === 1 ? 50 : (index / (stats.length - 1)) * 100
    const y = 100 - (val / maxVal) * 100
    return { ...item, val, x, y }
  })

  const linePath = buildSmoothPath(points)
  const first = points[0]
  const last = points[points.length - 1]
  const areaPath = `${linePath} L ${last.x} 100 L ${first.x} 100 Z`

  return (
    <div
      role="group"
      aria-label="Articles published by year"
      className="mt-5 rounded-xl border border-gray-200 bg-[#f6f3ec]/70 p-3.5 dark:border-gray-800 dark:bg-gray-900/60 sm:p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
            {mode === 'cumulative' ? 'Cumulative writing growth' : 'Articles per year'}
          </span>
          <span className="font-mono text-[11px] text-gray-600 dark:text-gray-400">
            &middot; {totalCount} total
          </span>
        </div>

        <div className="flex items-center gap-2">
          {selectedYear !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectYear('all')}
              className="font-mono text-[11px] font-semibold text-primary-600 hover:underline dark:text-primary-400"
            >
              Reset ({selectedYear})
            </button>
          )}
          <div
            role="group"
            aria-label="Chart mode"
            className="inline-flex rounded-md border border-gray-200 bg-white/90 p-0.5 dark:border-gray-800 dark:bg-gray-950/80"
          >
            {(
              [
                { id: 'cumulative', label: 'Cumulative' },
                { id: 'yearly', label: 'Per year' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                aria-pressed={mode === opt.id}
                className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium transition ${
                  mode === opt.id
                    ? 'bg-primary-500/15 text-primary-600 dark:bg-primary-400/20 dark:text-primary-300'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-5 pb-2 pt-6 sm:px-8">
        <div className="relative h-20 w-full sm:h-24">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="h-full w-full select-none overflow-visible"
            role="img"
            aria-label={
              mode === 'cumulative'
                ? `Line chart showing cumulative growth from ${first.val} articles in ${first.year} to ${last.val} articles in ${last.year}`
                : `Line chart showing articles published each year from ${first.year} to ${last.year}`
            }
          >
            <defs>
              <linearGradient id={`area-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.24" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[0, 33.3, 66.6, 100].map((gy) => (
              <line
                key={gy}
                x1="0"
                y1={gy}
                x2="100"
                y2={gy}
                vectorEffect="non-scaling-stroke"
                className="stroke-gray-300/70 dark:stroke-gray-800"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            ))}

            <path
              d={areaPath}
              className="text-primary-500 dark:text-primary-400"
              fill={`url(#area-${gradId})`}
            />

            <path
              d={linePath}
              fill="none"
              vectorEffect="non-scaling-stroke"
              className="stroke-primary-500 dark:stroke-primary-400"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          {points.map((pt) => {
            const active = selectedYear === pt.year
            const dimmed = selectedYear !== 'all' && !active
            return (
              <button
                key={pt.year}
                type="button"
                onClick={() => onSelectYear(active ? 'all' : pt.year)}
                aria-label={`${pt.year}: ${pt.val} ${mode === 'cumulative' ? 'total' : ''} articles`}
                aria-pressed={active}
                style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-2.5 transition-opacity focus-visible:outline-2 ${
                  dimmed ? 'opacity-50 hover:opacity-100' : 'opacity-100'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[11px] font-bold ${
                    active
                      ? 'text-primary-600 dark:text-primary-300'
                      : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {pt.val}
                </span>
                <span
                  aria-hidden="true"
                  className={`block h-3 w-3 rounded-full border-2 transition-transform group-hover:scale-110 ${
                    active
                      ? 'scale-110 border-[#faf9f6] bg-primary-500 ring-4 ring-primary-500/20 dark:border-[#141210] dark:bg-primary-400 dark:ring-primary-400/25'
                      : 'border-primary-500 bg-[#faf9f6] dark:border-primary-400 dark:bg-[#141210]'
                  }`}
                />
              </button>
            )
          })}
        </div>
      </div>

      <div
        className="mt-2 grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
      >
        {stats.map((item) => {
          const active = selectedYear === item.year
          const dimmed = selectedYear !== 'all' && !active
          return (
            <button
              key={item.year}
              type="button"
              onClick={() => onSelectYear(active ? 'all' : item.year)}
              aria-pressed={active}
              className={`min-h-[44px] rounded-md border px-1.5 py-1 text-center transition sm:min-h-0 sm:px-2 sm:py-1.5 ${
                active
                  ? 'border-primary-500 bg-white text-primary-600 shadow-sm dark:border-primary-400 dark:bg-gray-950/80 dark:text-primary-400'
                  : 'border-transparent bg-white/70 text-gray-700 hover:border-gray-300 hover:bg-white dark:bg-gray-950/40 dark:text-gray-300 dark:hover:border-gray-700'
              } ${dimmed ? 'opacity-55 hover:opacity-100' : ''}`}
            >
              <div className="font-display text-xs font-bold sm:text-sm">{item.year}</div>
              <div className="font-mono text-[10px] text-gray-600 dark:text-gray-400 sm:text-[11px]">
                <span>{mode === 'cumulative' ? `+${item.count}` : item.count}</span>
                <span className="hidden sm:inline"> {item.count === 1 ? 'post' : 'posts'}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
