'use client'

import { useState } from 'react'

type LbMode = 'l4' | 'l7'
type PoolId = 'api' | 'static' | 'canary'

interface SampleRequest {
  id: string
  label: string
  method: string
  path: string
  detail: string
  l7Pool: PoolId
}

interface TraceLog {
  seq: number
  mode: LbMode
  reqLabel: string
  targetPool: PoolId
  reason: string
}

const REQUESTS: SampleRequest[] = [
  {
    id: 'orders',
    label: 'GET /api/orders',
    method: 'GET',
    path: '/api/orders',
    detail: 'Standard JSON API call',
    l7Pool: 'api',
  },
  {
    id: 'static',
    label: 'GET /static/app.js',
    method: 'GET',
    path: '/static/app.js',
    detail: 'Static asset bundle',
    l7Pool: 'static',
  },
  {
    id: 'beta',
    label: 'GET /api/users (beta=1)',
    method: 'GET',
    path: '/api/users',
    detail: 'Cookie: beta=1 header',
    l7Pool: 'canary',
  },
  {
    id: 'ws',
    label: 'WSS /chat',
    method: 'WS',
    path: '/chat',
    detail: 'Long-lived socket connection',
    l7Pool: 'api',
  },
]

const POOLS: { id: PoolId; title: string; subtitle: string }[] = [
  { id: 'api', title: 'API Pool', subtitle: 'app-1, app-2 (Node/Go)' },
  { id: 'static', title: 'Static Pool', subtitle: 'nginx / S3 asset nodes' },
  { id: 'canary', title: 'Canary Pool', subtitle: 'v2-beta instances' },
]

export default function LoadBalancerRouter() {
  const [mode, setMode] = useState<LbMode>('l7')
  const [terminateTls, setTerminateTls] = useState(true)
  const [rrIndex, setRrIndex] = useState(0)
  const [seq, setSeq] = useState(0)
  const [activePool, setActivePool] = useState<PoolId | null>(null)
  const [selectedReq, setSelectedReq] = useState<SampleRequest>(REQUESTS[1])
  const [logs, setLogs] = useState<TraceLog[]>([])

  const canInspectHttp = mode === 'l7' && terminateTls

  const sendTraffic = (req: SampleRequest) => {
    setSelectedReq(req)
    const nextSeq = seq + 1
    setSeq(nextSeq)

    let targetPool: PoolId
    let reason: string

    if (canInspectHttp) {
      targetPool = req.l7Pool
      if (req.id === 'static') {
        reason = 'Read HTTP path /static/* → routed to Static Pool'
      } else if (req.id === 'beta') {
        reason = 'Read Cookie: beta=1 → routed to Canary Pool'
      } else if (req.id === 'ws') {
        reason = 'Read Upgrade: websocket → routed to API Pool'
      } else {
        reason = 'Read HTTP path /api/* → routed to API Pool'
      }
    } else {
      targetPool = POOLS[rrIndex % POOLS.length].id
      setRrIndex((prev) => prev + 1)
      reason =
        mode === 'l4'
          ? 'Sees only IP + TCP port → blind round-robin across pools'
          : 'TLS pass-through active → HTTP payload encrypted, fell back to round-robin'
    }

    setActivePool(targetPool)
    setLogs((prev) =>
      [{ seq: nextSeq, mode, reqLabel: req.label, targetPool, reason }, ...prev].slice(0, 6)
    )
  }

  return (
    <section
      aria-label="Interactive Layer 4 vs Layer 7 Load Balancer Router"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-col gap-2.5 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            Send Traffic Through L4 vs. L7
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['l4', 'Layer 4 (TCP)'],
              ['l7', 'Layer 7 (HTTP)'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => {
                setMode(id)
                setActivePool(null)
              }}
              className={`min-h-[40px] touch-manipulation rounded-md border px-3 py-1 text-xs font-semibold transition sm:min-h-0 ${
                mode === id
                  ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                  : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
          {mode === 'l7' && (
            <button
              type="button"
              aria-pressed={terminateTls}
              onClick={() => setTerminateTls((v) => !v)}
              className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-[11px] font-semibold transition sm:min-h-0 ${
                terminateTls
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/50 dark:bg-emerald-400/15 dark:text-emerald-300'
                  : 'border-amber-500/50 bg-amber-500/10 text-amber-800 dark:border-amber-400/50 dark:bg-amber-400/15 dark:text-amber-200'
              }`}
            >
              TLS: {terminateTls ? 'Terminated at LB' : 'Pass-through'}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        {/* Send Buttons */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
            Tap a request to route it
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {REQUESTS.map((req) => (
              <button
                key={req.id}
                type="button"
                onClick={() => sendTraffic(req)}
                className={`min-h-[48px] touch-manipulation rounded-lg border px-3 py-2 text-left transition active:scale-[0.99] ${
                  selectedReq.id === req.id && logs.length > 0
                    ? 'border-primary-500 bg-primary-500/10 dark:border-primary-400 dark:bg-primary-400/15'
                    : 'border-gray-200 bg-white hover:border-primary-500/50 dark:border-gray-700 dark:bg-gray-950/70'
                }`}
              >
                <div className="font-mono text-xs font-bold text-gray-900 dark:text-gray-100">
                  {req.label}
                </div>
                <div className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-400">
                  {req.detail}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Pipeline Visualization */}
        <div className="grid gap-3 md:grid-cols-[1.15fr_auto_1fr]">
          <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-gray-900 dark:text-gray-100">
                {mode === 'l4' ? 'L4 Load Balancer (TCP)' : 'L7 Load Balancer (HTTP)'}
              </span>
              <span
                className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                  canInspectHttp
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:text-emerald-300'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:border-amber-400/40 dark:text-amber-200'
                }`}
              >
                {canInspectHttp ? 'Can read HTTP' : 'IP + Port only'}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-[11px]">
              {[
                { field: 'Client IP / Port', visible: true },
                { field: 'TCP Flags', visible: true },
                { field: 'URL Path', visible: canInspectHttp },
                { field: 'Cookies / Headers', visible: canInspectHttp },
              ].map((item) => (
                <div
                  key={item.field}
                  className={`rounded-md border px-2.5 py-1.5 ${
                    item.visible
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-200'
                      : 'border-dashed border-gray-300 bg-gray-50 text-gray-400 line-through dark:border-gray-700 dark:bg-gray-900 dark:text-gray-500'
                  }`}
                >
                  {item.field}
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs leading-relaxed text-gray-600 dark:text-gray-300">
              {mode === 'l4'
                ? 'Ultra-fast packet forwarding with low CPU overhead—ideal for raw TCP, databases, and gaming servers.'
                : terminateTls
                  ? 'Decrypts TLS once at the edge so it can route /static, canary cookies, and WebSockets intelligently.'
                  : 'Without TLS termination, L7 cannot inspect encrypted HTTP headers and falls back to connection balancing.'}
            </p>
          </div>

          <div className="flex items-center justify-center font-mono text-xs font-bold text-gray-400 dark:text-gray-600">
            <span className="md:hidden">&darr;</span>
            <span className="hidden md:inline">&rarr;</span>
          </div>

          <div className="space-y-2">
            {POOLS.map((pool) => {
              const hit = activePool === pool.id
              return (
                <div
                  key={pool.id}
                  className={`min-w-0 rounded-xl border px-3.5 py-2.5 transition-colors ${
                    hit
                      ? 'border-primary-500 bg-primary-500/10 dark:border-primary-400 dark:bg-primary-400/15'
                      : 'border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-gray-900 dark:text-gray-100">
                    <span>{pool.title}</span>
                    {hit && (
                      <span className="shrink-0 rounded bg-primary-500/20 px-1.5 py-0.5 font-mono text-[10px] text-primary-700 dark:bg-primary-400/20 dark:text-primary-200">
                        ROUTED
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-gray-600 dark:text-gray-400">
                    {pool.subtitle}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Routing Decision Log */}
        <div aria-live="polite" className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
            Routing Log
          </div>
          {logs.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-200 px-4 py-4 text-center text-xs text-gray-600 dark:border-gray-800 dark:text-gray-400">
              Tap any request above, then switch between <strong>Layer 4</strong> and{' '}
              <strong>Layer 7</strong> to watch where it lands!
            </p>
          ) : (
            <div className="space-y-1.5">
              {logs.map((entry) => (
                <div
                  key={entry.seq}
                  className="flex flex-col gap-0.5 rounded-md border border-gray-200 bg-white px-3 py-2 text-xs dark:border-gray-800 dark:bg-gray-950/60 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                >
                  <span className="shrink-0 font-mono font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                    #{entry.seq} [{entry.mode.toUpperCase()}] {entry.reqLabel}
                  </span>
                  <span className="text-[11px] text-gray-600 dark:text-gray-400">
                    {entry.reason}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
