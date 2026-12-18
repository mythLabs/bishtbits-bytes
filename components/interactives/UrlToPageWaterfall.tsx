'use client'

import { useState } from 'react'

type Protocol = 'h2' | 'h3'

interface WaterfallPhase {
  id: string
  label: string
  ms: number
  color: string
  detail: string
  skipped?: boolean
}

export default function UrlToPageWaterfall() {
  const [dnsCached, setDnsCached] = useState(false)
  const [connReused, setConnReused] = useState(false)
  const [tlsResumed, setTlsResumed] = useState(false)
  const [protocol, setProtocol] = useState<Protocol>('h2')
  const [cdnHit, setCdnHit] = useState(false)
  const [selectedId, setSelectedId] = useState<string>('dns')

  const dnsMs = dnsCached ? 2 : 45
  const tcpMs = connReused ? 0 : protocol === 'h3' ? 0 : 40
  const tlsMs = connReused ? 0 : protocol === 'h3' ? (tlsResumed ? 15 : 40) : tlsResumed ? 25 : 55
  const ttfbMs = cdnHit ? 18 : 135
  const renderMs = 60

  const phases: WaterfallPhase[] = [
    {
      id: 'dns',
      label: 'DNS Lookup',
      ms: dnsMs,
      color: 'bg-sky-500 dark:bg-sky-400',
      skipped: dnsCached,
      detail: dnsCached
        ? 'OS/browser DNS cache hit—no recursive resolver trip needed (~2 ms).'
        : 'Cold lookup walks resolver → root → TLD → authoritative nameserver (~45 ms).',
    },
    {
      id: 'tcp',
      label: protocol === 'h3' ? 'TCP (Skipped)' : 'TCP Handshake',
      ms: tcpMs,
      color: 'bg-indigo-500 dark:bg-indigo-400',
      skipped: connReused || protocol === 'h3',
      detail:
        protocol === 'h3'
          ? 'HTTP/3 runs over QUIC (UDP), folding transport + TLS setup together!'
          : connReused
            ? 'Reused an existing keep-alive socket—zero TCP handshake latency.'
            : 'Three-way SYN → SYN-ACK → ACK round trip (~40 ms).',
    },
    {
      id: 'tls',
      label: protocol === 'h3' ? 'QUIC + TLS 1.3' : 'TLS 1.3 Handshake',
      ms: tlsMs,
      color: 'bg-amber-500 dark:bg-amber-400',
      skipped: connReused,
      detail: connReused
        ? 'Encrypted session already active—sent HTTP request immediately.'
        : tlsResumed
          ? 'Resumed session ticket (0-RTT / fast resumption) cuts handshake time sharply.'
          : 'Full certificate verification and key exchange (TLS 1.3 + hybrid PQC).',
    },
    {
      id: 'ttfb',
      label: cdnHit ? 'Edge Cache (TTFB)' : 'Origin + DB (TTFB)',
      ms: ttfbMs,
      color: cdnHit ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-primary-500 dark:bg-primary-400',
      detail: cdnHit
        ? 'CDN edge near the user answered immediately—origin stayed idle (~18 ms).'
        : 'Request traversed load balancer → reverse proxy → app server → database (~135 ms).',
    },
    {
      id: 'render',
      label: 'Download & Render',
      ms: renderMs,
      color: 'bg-rose-500 dark:bg-rose-400',
      detail:
        'Browser streams HTML, parses DOM/CSSOM, executes scripts, and paints the first frame.',
    },
  ]

  let cursor = 0
  const timeline = phases.map((phase) => {
    const start = cursor
    cursor += phase.ms
    return { ...phase, start }
  })
  const totalMs = cursor
  const scaleMax = Math.max(totalMs, 335)
  const selected = timeline.find((p) => p.id === selectedId) ?? timeline[0]

  const applyPreset = (preset: 'cold' | 'warm' | 'cdn' | 'h3') => {
    if (preset === 'cold') {
      setDnsCached(false)
      setConnReused(false)
      setTlsResumed(false)
      setProtocol('h2')
      setCdnHit(false)
    } else if (preset === 'warm') {
      setDnsCached(true)
      setConnReused(true)
      setTlsResumed(true)
      setProtocol('h2')
      setCdnHit(false)
    } else if (preset === 'cdn') {
      setDnsCached(true)
      setConnReused(true)
      setTlsResumed(true)
      setProtocol('h3')
      setCdnHit(true)
    } else {
      setDnsCached(false)
      setConnReused(false)
      setTlsResumed(false)
      setProtocol('h3')
      setCdnHit(false)
    }
  }

  return (
    <section
      aria-label="Interactive URL-to-Page Request Waterfall"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-col gap-2.5 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            See Where Every Millisecond Goes
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap">
          {(
            [
              ['cold', 'Cold Visit'],
              ['h3', 'Cold HTTP/3'],
              ['warm', 'Warm Keep-Alive'],
              ['cdn', 'CDN Edge Hit'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className="min-h-[40px] touch-manipulation rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 transition hover:border-primary-500/50 hover:text-primary-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 sm:min-h-0"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        {/* Total Banner + Protocol Toggle */}
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
              Estimated Time to First Render
            </div>
            <div className="font-mono text-2xl font-extrabold tabular-nums text-gray-900 dark:text-gray-100">
              {totalMs} ms{' '}
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                (illustrative breakdown)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['h2', 'HTTP/2 (TCP)'],
                ['h3', 'HTTP/3 (QUIC)'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={protocol === id}
                onClick={() => setProtocol(id)}
                className={`min-h-[40px] touch-manipulation rounded-md border px-3 py-1 text-xs font-semibold transition sm:min-h-0 ${
                  protocol === id
                    ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                    : 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Cache Toggles */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: 'DNS Cache', active: dnsCached, toggle: () => setDnsCached((v) => !v) },
            { label: 'Keep-Alive', active: connReused, toggle: () => setConnReused((v) => !v) },
            { label: 'TLS Resume', active: tlsResumed, toggle: () => setTlsResumed((v) => !v) },
            { label: 'CDN Edge Hit', active: cdnHit, toggle: () => setCdnHit((v) => !v) },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={item.active}
              onClick={item.toggle}
              className={`min-h-[42px] touch-manipulation rounded-lg border px-3 py-1.5 text-xs font-semibold transition active:scale-[0.99] sm:min-h-0 ${
                item.active
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/50 dark:bg-emerald-400/15 dark:text-emerald-300'
                  : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {item.label}: {item.active ? 'ON' : 'OFF'}
            </button>
          ))}
        </div>

        {/* Waterfall Chart */}
        <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70">
          {timeline.map((phase) => {
            const leftPct = (phase.start / scaleMax) * 100
            const widthPct = phase.ms === 0 ? 0 : Math.max(2, (phase.ms / scaleMax) * 100)
            const active = selectedId === phase.id
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => setSelectedId(phase.id)}
                className={`block w-full touch-manipulation rounded-lg border p-2.5 text-left transition ${
                  active
                    ? 'border-primary-500/60 bg-primary-500/5 dark:border-primary-400/60 dark:bg-primary-400/10'
                    : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-900/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {phase.label}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-gray-700 dark:text-gray-300">
                    {phase.ms} ms
                  </span>
                </div>
                <div className="relative mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  {phase.ms > 0 && (
                    <div
                      className={`absolute top-0 h-full rounded-full transition-[left,width] duration-200 ${phase.color}`}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    />
                  )}
                </div>
              </button>
            )
          })}
        </div>

        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-4 py-3 text-xs leading-relaxed text-sky-900 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-200"
        >
          <strong>{selected.label}:</strong> {selected.detail}
        </div>
      </div>
    </section>
  )
}
