'use client'

import { useState } from 'react'

type VisibilityMode = 'public' | 'private' | 'no-store'
type HopResult = 'browser' | 'cdn' | 'origin-304' | 'origin-200'

interface Preset {
  label: string
  hint: string
  visibility: VisibilityMode
  maxAge: number
  sMaxAge: number
  useEtag: boolean
}

interface TraceEntry {
  step: number
  timeSec: number
  hop: HopResult
  status: string
  summary: string
}

const PRESETS: Preset[] = [
  {
    label: 'CDN Shield (s-maxage)',
    hint: 'Browser expires at 30s, but CDN keeps shielding Origin until 120s.',
    visibility: 'public',
    maxAge: 30,
    sMaxAge: 120,
    useEtag: true,
  },
  {
    label: 'HTML + ETag (304)',
    hint: 'Browser always checks Origin, but 304 avoids re-downloading the body.',
    visibility: 'public',
    maxAge: 0,
    sMaxAge: 0,
    useEtag: true,
  },
  {
    label: 'Immutable Asset',
    hint: 'Browser serves from local disk/memory immediately with zero network hops.',
    visibility: 'public',
    maxAge: 300,
    sMaxAge: 300,
    useEtag: true,
  },
  {
    label: 'Banking / Private (no-store)',
    hint: 'Never saved in Browser or CDN—every single request wakes up Origin.',
    visibility: 'no-store',
    maxAge: 0,
    sMaxAge: 0,
    useEtag: false,
  },
]

export default function HttpCacheSimulator() {
  const [visibility, setVisibility] = useState<VisibilityMode>('public')
  const [maxAge, setMaxAge] = useState(30)
  const [sMaxAge, setSMaxAge] = useState(120)
  const [useEtag, setUseEtag] = useState(true)

  const [clockSec, setClockSec] = useState(0)
  const [originVersion, setOriginVersion] = useState(1)
  const [browserEntry, setBrowserEntry] = useState<{
    storedAt: number
    version: number
  } | null>(null)
  const [cdnEntry, setCdnEntry] = useState<{
    storedAt: number
    version: number
  } | null>(null)
  const [traces, setTraces] = useState<TraceEntry[]>([])

  const buildHeaderString = () => {
    if (visibility === 'no-store') return 'Cache-Control: no-store'
    const parts: string[] = [visibility]
    parts.push(maxAge === 0 ? 'no-cache' : `max-age=${maxAge}`)
    if (visibility === 'public' && sMaxAge > 0) {
      parts.push(`s-maxage=${sMaxAge}`)
    }
    return `Cache-Control: ${parts.join(', ')}`
  }

  const resetAll = () => {
    setClockSec(0)
    setOriginVersion(1)
    setBrowserEntry(null)
    setCdnEntry(null)
    setTraces([])
  }

  const sendRequest = () => {
    const step = traces.length + 1
    let hop: HopResult = 'origin-200'
    let status = '200 OK'
    let summary = ''

    const browserFresh =
      visibility !== 'no-store' &&
      browserEntry !== null &&
      maxAge > 0 &&
      clockSec - browserEntry.storedAt < maxAge

    const effectiveCdnTtl = sMaxAge > 0 ? sMaxAge : maxAge
    const cdnFresh =
      visibility === 'public' &&
      cdnEntry !== null &&
      effectiveCdnTtl > 0 &&
      clockSec - cdnEntry.storedAt < effectiveCdnTtl

    if (browserFresh && browserEntry) {
      const age = clockSec - browserEntry.storedAt
      hop = 'browser'
      status = '200 (Local Cache HIT)'
      summary = `Browser served v${browserEntry.version} locally (${age}s < ${maxAge}s) — zero network traffic!`
    } else if (cdnFresh && cdnEntry) {
      const age = clockSec - cdnEntry.storedAt
      hop = 'cdn'
      status = '200 OK (CDN Edge HIT)'
      summary = `Browser expired, so it asked CDN. CDN served v${cdnEntry.version} (${age}s < ${effectiveCdnTtl}s) — Origin stayed asleep!`
      setBrowserEntry({ storedAt: clockSec, version: cdnEntry.version })
    } else if (
      visibility !== 'no-store' &&
      useEtag &&
      browserEntry !== null &&
      browserEntry.version === originVersion
    ) {
      hop = 'origin-304'
      status = '304 Not Modified'
      summary = `Asked Origin with ETag "v${browserEntry.version}". Nothing changed, so Origin sent a tiny 304 confirmation instead of the full body.`
      setBrowserEntry({ storedAt: clockSec, version: originVersion })
      if (visibility === 'public') {
        setCdnEntry({ storedAt: clockSec, version: originVersion })
      }
    } else {
      hop = 'origin-200'
      status = '200 OK (Origin MISS)'
      summary =
        visibility === 'no-store'
          ? 'no-store blocks caching everywhere — fetched fresh data straight from Origin.'
          : `No valid cache (or Origin updated to v${originVersion}) — downloaded full payload from Origin.`
      if (visibility !== 'no-store') {
        setBrowserEntry({ storedAt: clockSec, version: originVersion })
        if (visibility === 'public') {
          setCdnEntry({ storedAt: clockSec, version: originVersion })
        }
      }
    }

    setTraces((prev) => [{ step, timeSec: clockSec, hop, status, summary }, ...prev].slice(0, 8))
  }

  const latest = traces[0]
  const browserAge = browserEntry ? clockSec - browserEntry.storedAt : null
  const browserPct =
    browserEntry && maxAge > 0
      ? Math.max(0, Math.min(100, ((maxAge - (browserAge ?? 0)) / maxAge) * 100))
      : 0

  const cdnTtl = sMaxAge > 0 ? sMaxAge : maxAge
  const cdnAge = cdnEntry ? clockSec - cdnEntry.storedAt : null
  const cdnPct =
    cdnEntry && cdnTtl > 0
      ? Math.max(0, Math.min(100, ((cdnTtl - (cdnAge ?? 0)) / cdnTtl) * 100))
      : 0

  const hopReachedCdn = latest && latest.hop !== 'browser'
  const hopReachedOrigin = latest && (latest.hop === 'origin-200' || latest.hop === 'origin-304')

  const activePreset = PRESETS.find(
    (p) =>
      p.visibility === visibility &&
      p.maxAge === maxAge &&
      p.sMaxAge === sMaxAge &&
      p.useEtag === useEtag
  )

  return (
    <section
      aria-label="Interactive HTTP Cache and CDN Simulator"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-col gap-2.5 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            Watch Where Your Request Stops
          </span>
        </div>
        <div className="space-y-1 sm:flex sm:flex-wrap sm:items-center sm:gap-1.5 sm:space-y-0">
          <span className="block text-[11px] text-gray-600 dark:text-gray-400 sm:inline">
            Scenarios:
          </span>
          <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
            {PRESETS.map((preset) => {
              const active = activePreset?.label === preset.label
              return (
                <button
                  key={preset.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setVisibility(preset.visibility)
                    setMaxAge(preset.maxAge)
                    setSMaxAge(preset.sMaxAge)
                    setUseEtag(preset.useEtag)
                    resetAll()
                  }}
                  className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-[11px] font-medium transition sm:min-h-0 sm:px-2 sm:py-0.5 ${
                    active
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        {activePreset && (
          <p className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-3.5 py-2 text-xs font-medium text-sky-900 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-200">
            <strong>Scenario goal:</strong> {activePreset.hint}
          </p>
        )}

        {/* Visual 3-Hop Pipeline */}
        <div className="grid items-stretch gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {/* Browser */}
          <div
            className={`flex min-w-0 flex-col justify-between rounded-xl border p-3.5 transition-colors ${
              latest?.hop === 'browser'
                ? 'border-emerald-500 bg-emerald-500/10 dark:border-emerald-400 dark:bg-emerald-400/15'
                : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950/60'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-gray-900 dark:text-gray-100">
                <span>1. Browser</span>
                {latest?.hop === 'browser' && (
                  <span className="shrink-0 rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
                    ANSWERED
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-[11px] tabular-nums text-gray-600 dark:text-gray-400">
                {browserEntry ? `v${browserEntry.version} · age ${browserAge}s` : 'Empty'}
              </p>
            </div>
            {visibility !== 'no-store' && maxAge > 0 && (
              <div className="mt-3 space-y-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                  <div
                    className="h-full bg-emerald-500 transition-[width] duration-200 dark:bg-emerald-400"
                    style={{ width: `${Math.round(browserPct)}%` }}
                  />
                </div>
                <div className="font-mono text-[10px] tabular-nums text-gray-600 dark:text-gray-400">
                  {browserEntry
                    ? browserPct > 0
                      ? `Fresh (${maxAge - (browserAge ?? 0)}s left)`
                      : 'Stale (needs check)'
                    : `TTL: ${maxAge}s`}
                </div>
              </div>
            )}
          </div>

          {/* Connector 1 */}
          <div className="flex items-center justify-center py-0.5 font-mono text-xs font-bold">
            <span
              className={
                hopReachedCdn
                  ? 'text-primary-500 dark:text-primary-400'
                  : 'text-gray-300 dark:text-gray-700'
              }
            >
              <span className="sm:hidden">&darr;</span>
              <span className="hidden sm:inline">&rarr;</span>
            </span>
          </div>

          {/* CDN */}
          <div
            className={`flex min-w-0 flex-col justify-between rounded-xl border p-3.5 transition-colors ${
              latest?.hop === 'cdn'
                ? 'border-sky-500 bg-sky-500/10 dark:border-sky-400 dark:bg-sky-400/15'
                : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950/60'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-gray-900 dark:text-gray-100">
                <span>2. CDN Edge</span>
                {latest?.hop === 'cdn' && (
                  <span className="shrink-0 rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] text-sky-700 dark:text-sky-300">
                    ANSWERED
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-[11px] tabular-nums text-gray-600 dark:text-gray-400">
                {visibility !== 'public'
                  ? `Bypassed (${visibility})`
                  : cdnEntry
                    ? `v${cdnEntry.version} · age ${cdnAge}s`
                    : 'Empty'}
              </p>
            </div>
            {visibility === 'public' && cdnTtl > 0 && (
              <div className="mt-3 space-y-1">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                  <div
                    className="h-full bg-sky-500 transition-[width] duration-200 dark:bg-sky-400"
                    style={{ width: `${Math.round(cdnPct)}%` }}
                  />
                </div>
                <div className="font-mono text-[10px] tabular-nums text-gray-600 dark:text-gray-400">
                  {cdnEntry
                    ? cdnPct > 0
                      ? `Fresh (${cdnTtl - (cdnAge ?? 0)}s left)`
                      : 'Stale (needs check)'
                    : `TTL: ${cdnTtl}s`}
                </div>
              </div>
            )}
          </div>

          {/* Connector 2 */}
          <div className="flex items-center justify-center py-0.5 font-mono text-xs font-bold">
            <span
              className={
                hopReachedOrigin
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-gray-300 dark:text-gray-700'
              }
            >
              <span className="sm:hidden">&darr;</span>
              <span className="hidden sm:inline">&rarr;</span>
            </span>
          </div>

          {/* Origin */}
          <div
            className={`flex min-w-0 flex-col justify-between rounded-xl border p-3.5 transition-colors ${
              hopReachedOrigin
                ? 'border-amber-500 bg-amber-500/10 dark:border-amber-400 dark:bg-amber-400/15'
                : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950/60'
            }`}
          >
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-gray-900 dark:text-gray-100">
                <span>3. Origin</span>
                {hopReachedOrigin && latest && (
                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-mono text-[10px] text-amber-800 dark:text-amber-300">
                    {latest.hop === 'origin-304' ? '304' : '200'}
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-[11px] text-gray-600 dark:text-gray-400">
                Live version: v{originVersion}
              </p>
            </div>
            <div className="mt-3 font-mono text-[10px] text-gray-600 dark:text-gray-400">
              {hopReachedOrigin ? 'Woken up for this request' : 'Sleeping (0 origin load)'}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 font-mono text-xs text-gray-800 dark:border-gray-800 dark:bg-gray-950 dark:text-gray-200 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
          <span className="break-words">
            {buildHeaderString()}
            {useEtag && visibility !== 'no-store' ? ` · ETag: "v${originVersion}"` : ''}
          </span>
          <span className="shrink-0 text-[11px] tabular-nums text-gray-600 dark:text-gray-400">
            Clock: t = {clockSec}s
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={sendRequest}
            className="col-span-2 min-h-[44px] touch-manipulation rounded-lg bg-primary-500 px-4 py-2 text-xs font-semibold tabular-nums text-white transition hover:bg-primary-600 active:scale-[0.99] dark:bg-primary-400 dark:text-gray-950 dark:hover:bg-primary-300 sm:col-span-1 sm:min-h-[42px]"
          >
            Send Request (t={clockSec}s)
          </button>
          <button
            type="button"
            onClick={() => setClockSec((prev) => prev + 45)}
            className="min-h-[44px] touch-manipulation rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition hover:border-gray-300 active:scale-[0.99] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 sm:min-h-[42px]"
          >
            Time +45s
          </button>
          <button
            type="button"
            onClick={() => setClockSec((prev) => prev + 180)}
            className="min-h-[44px] touch-manipulation rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 transition hover:border-gray-300 active:scale-[0.99] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 sm:min-h-[42px]"
          >
            Time +3m
          </button>
          <button
            type="button"
            onClick={() => setOriginVersion((prev) => prev + 1)}
            className="min-h-[44px] touch-manipulation rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-500/15 active:scale-[0.99] dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200 sm:min-h-[42px]"
          >
            Publish v{originVersion + 1}
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="min-h-[44px] touch-manipulation rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-600 transition hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 sm:min-h-[42px]"
          >
            Reset
          </button>
        </div>

        {/* Header Toggles */}
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <fieldset className="col-span-2 space-y-1.5 sm:col-span-1">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              Visibility
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(['public', 'private', 'no-store'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={visibility === mode}
                  onClick={() => {
                    setVisibility(mode)
                    resetAll()
                  }}
                  className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-xs font-medium transition sm:min-h-0 ${
                    visibility === mode
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              Browser max-age
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {[0, 30, 300].map((val) => (
                <button
                  key={val}
                  type="button"
                  disabled={visibility === 'no-store'}
                  aria-pressed={maxAge === val}
                  onClick={() => {
                    setMaxAge(val)
                    resetAll()
                  }}
                  className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-0 ${
                    maxAge === val
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {val === 0 ? '0s' : `${val}s`}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              CDN s-maxage
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {[0, 120, 300].map((val) => (
                <button
                  key={val}
                  type="button"
                  disabled={visibility !== 'public'}
                  aria-pressed={sMaxAge === val}
                  onClick={() => {
                    setSMaxAge(val)
                    resetAll()
                  }}
                  className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-0 ${
                    sMaxAge === val
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {val === 0 ? 'Off' : `${val}s`}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="col-span-2 space-y-1.5 sm:col-span-1">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              ETag check
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {[true, false].map((flag) => (
                <button
                  key={String(flag)}
                  type="button"
                  disabled={visibility === 'no-store'}
                  aria-pressed={useEtag === flag}
                  onClick={() => {
                    setUseEtag(flag)
                    resetAll()
                  }}
                  className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-0 ${
                    useEtag === flag
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {flag ? 'On' : 'Off'}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div aria-live="polite" className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
            Request Trace
          </div>
          {traces.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-200 px-4 py-4 text-center text-xs text-gray-600 dark:border-gray-800 dark:text-gray-400">
              Click <strong>Send Request</strong>, advance the clock by <strong>+45s</strong>, and
              send another request to see Browser vs. CDN vs. Origin respond!
            </p>
          ) : (
            <div className="space-y-1.5">
              {traces.map((tr) => (
                <div
                  key={tr.step}
                  className="rounded-md border border-gray-200 bg-white px-3 py-2 text-xs dark:border-gray-800 dark:bg-gray-950/60"
                >
                  <div className="font-mono font-semibold text-gray-900 dark:text-gray-100">
                    #{tr.step} (t={tr.timeSec}s) · {tr.status}
                  </div>
                  <p className="mt-0.5 text-gray-700 dark:text-gray-300">{tr.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
