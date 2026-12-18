'use client'

import { useEffect, useState } from 'react'

type AlgoId = 'token-bucket' | 'leaky-bucket' | 'fixed-window' | 'sliding-log'

interface RequestEvent {
  id: number
  allowed: boolean
  reason: string
  simMs: number
}

interface EngineState {
  simMs: number
  tokens: number
  queueCount: number
  fixedCount: number
  fixedWindowIndex: number
  slidingTimestamps: number[]
  events: RequestEvent[]
  stats: { allowed: number; blocked: number }
  boundaryNote: string | null
  nextId: number
}

const ALGOS: {
  id: AlgoId
  label: string
  analogy: string
  lesson: string
}[] = [
  {
    id: 'token-bucket',
    label: 'Token Bucket',
    analogy: 'Arcade tokens drop into a jar at a steady pace. Every request spends 1 token.',
    lesson:
      'Great for real APIs: idle users save up tokens to handle sudden bursts, while sustained floods get throttled.',
  },
  {
    id: 'leaky-bucket',
    label: 'Leaky Bucket',
    analogy: 'Requests queue in a funnel and drip out at one smooth, predictable speed.',
    lesson:
      'Protects fragile databases by smoothing bursts into a flat output rate—extra bursts overflow immediately.',
  },
  {
    id: 'fixed-window',
    label: 'Fixed Window',
    analogy: 'Counts requests on a wall clock (0–5s, 5–10s). Counter resets to zero on the tick.',
    lesson:
      'Watch out for the Boundary Trap: a burst right before 5.0s plus another right after 5.0s lets 2× the limit slip through!',
  },
  {
    id: 'sliding-log',
    label: 'Sliding Window',
    analogy: 'Checks a moving 5-second spotlight behind "now"—no sudden clock-tick resets.',
    lesson:
      'Immune to the Fixed Window boundary bug, at the cost of storing timestamps for every recent request.',
  },
]

const WINDOW_MS = 5000

function createInitialState(cap: number): EngineState {
  return {
    simMs: 0,
    tokens: cap,
    queueCount: 0,
    fixedCount: 0,
    fixedWindowIndex: 0,
    slidingTimestamps: [],
    events: [],
    stats: { allowed: 0, blocked: 0 },
    boundaryNote: null,
    nextId: 0,
  }
}

function applyRequests(
  prev: EngineState,
  algo: AlgoId,
  capacity: number,
  count: number,
  clearBoundaryNote: boolean
): EngineState {
  const newEvents: RequestEvent[] = []
  let addedAllowed = 0
  let addedBlocked = 0
  let nextId = prev.nextId
  let tokens = prev.tokens
  let queueCount = prev.queueCount
  let fixedCount = prev.fixedCount
  const fixedWindowIndex = prev.fixedWindowIndex
  let slidingTimestamps = prev.slidingTimestamps

  if (algo === 'token-bucket') {
    for (let i = 0; i < count; i++) {
      nextId += 1
      if (tokens >= 1) {
        tokens -= 1
        addedAllowed += 1
        newEvents.push({
          id: nextId,
          allowed: true,
          reason: `Spent 1 token (${Math.floor(tokens)} left)`,
          simMs: prev.simMs,
        })
      } else {
        addedBlocked += 1
        newEvents.push({
          id: nextId,
          allowed: false,
          reason: 'Bucket empty (wait for drip)',
          simMs: prev.simMs,
        })
      }
    }
  } else if (algo === 'leaky-bucket') {
    for (let i = 0; i < count; i++) {
      nextId += 1
      if (queueCount + 1 <= capacity) {
        queueCount += 1
        addedAllowed += 1
        newEvents.push({
          id: nextId,
          allowed: true,
          reason: `Entered queue (${Math.ceil(queueCount)}/${capacity})`,
          simMs: prev.simMs,
        })
      } else {
        addedBlocked += 1
        newEvents.push({
          id: nextId,
          allowed: false,
          reason: 'Funnel full (spilled over)',
          simMs: prev.simMs,
        })
      }
    }
  } else if (algo === 'fixed-window') {
    for (let i = 0; i < count; i++) {
      nextId += 1
      if (fixedCount + 1 <= capacity) {
        fixedCount += 1
        addedAllowed += 1
        newEvents.push({
          id: nextId,
          allowed: true,
          reason: `Window #${fixedWindowIndex + 1}: ${fixedCount}/${capacity}`,
          simMs: prev.simMs,
        })
      } else {
        addedBlocked += 1
        newEvents.push({
          id: nextId,
          allowed: false,
          reason: `Window #${fixedWindowIndex + 1} full`,
          simMs: prev.simMs,
        })
      }
    }
  } else {
    const cutoff = prev.simMs - WINDOW_MS
    const active = slidingTimestamps.filter((t) => t > cutoff)
    for (let i = 0; i < count; i++) {
      nextId += 1
      if (active.length < capacity) {
        active.push(prev.simMs + i)
        addedAllowed += 1
        newEvents.push({
          id: nextId,
          allowed: true,
          reason: `Last 5s: ${active.length}/${capacity}`,
          simMs: prev.simMs,
        })
      } else {
        addedBlocked += 1
        newEvents.push({
          id: nextId,
          allowed: false,
          reason: `Last 5s full (${capacity}/${capacity})`,
          simMs: prev.simMs,
        })
      }
    }
    slidingTimestamps = active
  }

  return {
    ...prev,
    tokens,
    queueCount,
    fixedCount,
    fixedWindowIndex,
    slidingTimestamps,
    nextId,
    boundaryNote: clearBoundaryNote ? null : prev.boundaryNote,
    stats: {
      allowed: prev.stats.allowed + addedAllowed,
      blocked: prev.stats.blocked + addedBlocked,
    },
    events: [...newEvents.reverse(), ...prev.events].slice(0, 10),
  }
}

export default function RateLimiterSimulator() {
  const [algo, setAlgo] = useState<AlgoId>('token-bucket')
  const [capacity, setCapacity] = useState(5)
  const [ratePerSec, setRatePerSec] = useState(1)
  const [autoTraffic, setAutoTraffic] = useState(false)
  const [engine, setEngine] = useState<EngineState>(() => createInitialState(5))

  const algoMeta = ALGOS.find((a) => a.id === algo) ?? ALGOS[0]

  const resetSimulation = (nextCap = capacity) => {
    setAutoTraffic(false)
    setEngine(createInitialState(nextCap))
  }

  // Only tick when autoTraffic is running OR active buckets/windows have state to decay/reset
  const hasActiveWork =
    autoTraffic ||
    (algo === 'token-bucket' && engine.tokens < capacity) ||
    (algo === 'leaky-bucket' && engine.queueCount > 0) ||
    (algo === 'fixed-window' && engine.fixedCount > 0) ||
    (algo === 'sliding-log' && engine.slidingTimestamps.length > 0)

  useEffect(() => {
    if (!hasActiveWork) return

    const timer = window.setInterval(() => {
      setEngine((prev) => {
        const nextMs = prev.simMs + 250
        const refillStep = ratePerSec * 0.25

        if (algo === 'token-bucket') {
          return {
            ...prev,
            simMs: nextMs,
            tokens: Math.min(capacity, Number((prev.tokens + refillStep).toFixed(2))),
          }
        }
        if (algo === 'leaky-bucket') {
          return {
            ...prev,
            simMs: nextMs,
            queueCount: Math.max(0, Number((prev.queueCount - refillStep).toFixed(2))),
          }
        }
        if (algo === 'fixed-window') {
          const nextIdx = Math.floor(nextMs / WINDOW_MS)
          return {
            ...prev,
            simMs: nextMs,
            fixedWindowIndex: nextIdx,
            fixedCount: nextIdx !== prev.fixedWindowIndex ? 0 : prev.fixedCount,
          }
        }

        const cutoff = nextMs - WINDOW_MS
        const pruned = prev.slidingTimestamps.filter((t) => t > cutoff)
        return {
          ...prev,
          simMs: nextMs,
          slidingTimestamps:
            pruned.length === prev.slidingTimestamps.length ? prev.slidingTimestamps : pruned,
        }
      })
    }, 250)

    return () => window.clearInterval(timer)
  }, [hasActiveWork, algo, capacity, ratePerSec])

  useEffect(() => {
    if (!autoTraffic) return
    const timer = window.setInterval(() => {
      setEngine((prev) => applyRequests(prev, algo, capacity, 1, true))
    }, 650)
    return () => window.clearInterval(timer)
  }, [autoTraffic, algo, capacity])

  const sendRequests = (count: number) => {
    setEngine((prev) => applyRequests(prev, algo, capacity, count, true))
  }

  // Deterministic "Boundary Burst Trap" experiment for Fixed vs Sliding window
  const runBoundaryTrap = (targetAlgo: 'fixed-window' | 'sliding-log') => {
    setAutoTraffic(false)
    setAlgo(targetAlgo)
    const cap = 4
    setCapacity(cap)

    if (targetAlgo === 'fixed-window') {
      const list: RequestEvent[] = []
      let id = 0
      for (let i = 0; i < cap; i++) {
        id += 1
        list.push({
          id,
          allowed: true,
          reason: `Window #1 (4.5s): ${i + 1}/${cap}`,
          simMs: 4500,
        })
      }
      for (let i = 0; i < cap; i++) {
        id += 1
        list.push({
          id,
          allowed: true,
          reason: `Window #2 (5.2s): ${i + 1}/${cap}`,
          simMs: 5200,
        })
      }
      setEngine({
        simMs: 5250,
        tokens: cap,
        queueCount: 0,
        fixedCount: cap,
        fixedWindowIndex: 1,
        slidingTimestamps: [],
        events: list.reverse(),
        stats: { allowed: cap * 2, blocked: 0 },
        boundaryNote:
          'Boundary Bug Exposed! All 8 requests (2× your limit of 4) were allowed inside 0.7 seconds because the fixed clock reset at 5.0s.',
        nextId: id,
      })
    } else {
      const stamps = [4500, 4510, 4520, 4530]
      const list: RequestEvent[] = []
      let id = 0
      for (let i = 0; i < cap; i++) {
        id += 1
        list.push({
          id,
          allowed: true,
          reason: `Last 5s (4.5s): ${i + 1}/${cap}`,
          simMs: 4500,
        })
      }
      for (let i = 0; i < cap; i++) {
        id += 1
        list.push({
          id,
          allowed: false,
          reason: 'Last 5s full (5.2s): blocked!',
          simMs: 5200,
        })
      }
      setEngine({
        simMs: 5250,
        tokens: cap,
        queueCount: 0,
        fixedCount: 0,
        fixedWindowIndex: 0,
        slidingTimestamps: stamps,
        events: list.reverse(),
        stats: { allowed: cap, blocked: cap },
        boundaryNote:
          'Sliding Window caught the spike! Only 4 were allowed between 4.5s and 5.2s; the second burst of 4 was cleanly rejected with 429.',
        nextId: id,
      })
    }
  }

  const windowElapsedMs = engine.simMs % WINDOW_MS
  const windowRemainingSec = ((WINDOW_MS - windowElapsedMs) / 1000).toFixed(1)
  const filledSlots =
    algo === 'token-bucket'
      ? Math.floor(engine.tokens)
      : algo === 'leaky-bucket'
        ? Math.ceil(engine.queueCount)
        : algo === 'fixed-window'
          ? engine.fixedCount
          : engine.slidingTimestamps.length

  return (
    <section
      aria-label="Interactive Rate Limiter Visualizer"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-col gap-2.5 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            Choose an Algorithm &amp; Stress-Test It
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
          {ALGOS.map((item) => {
            const active = algo === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setAlgo(item.id)
                  resetSimulation(capacity)
                }}
                className={`min-h-[42px] touch-manipulation rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 sm:py-1 ${
                  active
                    ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-4 p-4 sm:space-y-5 sm:p-6">
        <div className="flex flex-col gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs dark:border-amber-400/30 dark:bg-amber-400/10 sm:flex-row sm:flex-wrap sm:items-center">
          <span className="font-semibold text-amber-900 dark:text-amber-200">
            Try this experiment:
          </span>
          <div className="grid grid-cols-1 gap-1.5 sm:flex sm:flex-wrap">
            <button
              type="button"
              onClick={() => runBoundaryTrap('fixed-window')}
              className="min-h-[40px] touch-manipulation rounded-md border border-amber-500/40 bg-white px-2.5 py-1 text-left font-medium text-amber-900 transition hover:bg-amber-50 dark:border-amber-400/40 dark:bg-gray-900 dark:text-amber-200 sm:min-h-0 sm:text-center"
            >
              Trigger Boundary Bug (Fixed Window)
            </button>
            <button
              type="button"
              onClick={() => runBoundaryTrap('sliding-log')}
              className="min-h-[40px] touch-manipulation rounded-md border border-amber-500/40 bg-white px-2.5 py-1 text-left font-medium text-amber-900 transition hover:bg-amber-50 dark:border-amber-400/40 dark:bg-gray-900 dark:text-amber-200 sm:min-h-0 sm:text-center"
            >
              Compare with Sliding Window
            </button>
          </div>
        </div>

        {engine.boundaryNote && (
          <div
            role="status"
            className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium leading-relaxed ${
              algo === 'fixed-window'
                ? 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:border-rose-400/40 dark:bg-rose-400/15 dark:text-rose-200'
                : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-200'
            }`}
          >
            {engine.boundaryNote}
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-5 lg:gap-5">
          {/* Visual Machine */}
          <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-400">
                {algo === 'token-bucket'
                  ? 'Visual Token Bucket'
                  : algo === 'leaky-bucket'
                    ? 'Visual Queue Funnel'
                    : algo === 'fixed-window'
                      ? `Window #${engine.fixedWindowIndex + 1} (${windowRemainingSec}s)`
                      : 'Trailing 5.0s Spotlight'}
              </span>
              <span className="font-mono text-xs font-semibold tabular-nums text-gray-800 dark:text-gray-200">
                {algo === 'token-bucket'
                  ? `${engine.tokens.toFixed(1)} / ${capacity} tokens`
                  : `${filledSlots} / ${capacity} used`}
              </span>
            </div>

            {/* Slot Visuals */}
            <div
              aria-hidden="true"
              className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200/80 bg-[#faf9f6] p-3 dark:border-gray-800 dark:bg-gray-900/70 sm:p-3.5"
            >
              {Array.from({ length: capacity }).map((_, idx) => {
                const isFilled = idx < filledSlots
                if (algo === 'token-bucket') {
                  return (
                    <div
                      key={idx}
                      className={`flex h-9 w-9 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition-transform duration-150 ${
                        isFilled
                          ? 'scale-100 border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-400/20 dark:text-emerald-300'
                          : 'scale-95 border-dashed border-gray-300 bg-transparent text-gray-400 dark:border-gray-700 dark:text-gray-600'
                      }`}
                    >
                      {isFilled ? '1' : '·'}
                    </div>
                  )
                }
                return (
                  <div
                    key={idx}
                    className={`flex h-9 min-w-[2.5rem] flex-1 items-center justify-center rounded-md border font-mono text-xs font-bold transition-colors duration-150 ${
                      isFilled
                        ? 'border-primary-500 bg-primary-500/15 text-primary-700 dark:border-primary-400 dark:bg-primary-400/20 dark:text-primary-200'
                        : 'border-dashed border-gray-300 bg-transparent text-gray-400 dark:border-gray-700 dark:text-gray-600'
                    }`}
                  >
                    {isFilled ? 'REQ' : '—'}
                  </div>
                )
              })}
            </div>

            {algo === 'fixed-window' && (
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px] tabular-nums text-gray-600 dark:text-gray-400">
                  <span>Current 5s window progress</span>
                  <span>{Math.round((windowElapsedMs / WINDOW_MS) * 100)}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div
                    className="h-full bg-amber-500 transition-[width] duration-200 dark:bg-amber-400"
                    style={{ width: `${Math.round((windowElapsedMs / WINDOW_MS) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            <div className="rounded-md bg-gray-50 px-3 py-2.5 text-xs leading-relaxed text-gray-700 dark:bg-gray-900 dark:text-gray-300">
              <p>
                <strong className="text-gray-900 dark:text-gray-100">Mental model:</strong>{' '}
                {algoMeta.analogy}
              </p>
              <p className="mt-1">
                <strong className="text-gray-900 dark:text-gray-100">Why it matters:</strong>{' '}
                {algoMeta.lesson}
              </p>
            </div>
          </div>

          {/* Controls + Scoreboard (Actions first on mobile so taps stay near the visualizer) */}
          <div className="flex flex-col-reverse justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70 lg:col-span-2 lg:flex-col">
            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs font-semibold text-gray-800 dark:text-gray-200">
                  <label htmlFor="rl-cap">Limit / Capacity</label>
                  <span className="font-mono tabular-nums text-primary-600 dark:text-primary-400">
                    {capacity}
                  </span>
                </div>
                <input
                  id="rl-cap"
                  type="range"
                  min={3}
                  max={10}
                  value={capacity}
                  onChange={(e) => {
                    const next = Number(e.target.value)
                    setCapacity(next)
                    resetSimulation(next)
                  }}
                  className="h-7 w-full cursor-pointer touch-pan-y accent-primary-500 dark:accent-primary-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-semibold text-gray-800 dark:text-gray-200">
                  <label htmlFor="rl-rate">
                    {algo === 'token-bucket'
                      ? 'Refill speed'
                      : algo === 'leaky-bucket'
                        ? 'Drain speed'
                        : 'Window size'}
                  </label>
                  <span className="font-mono tabular-nums text-primary-600 dark:text-primary-400">
                    {algo === 'token-bucket' || algo === 'leaky-bucket'
                      ? `${ratePerSec}/sec`
                      : '5s'}
                  </span>
                </div>
                <input
                  id="rl-rate"
                  type="range"
                  min={1}
                  max={4}
                  disabled={algo === 'fixed-window' || algo === 'sliding-log'}
                  value={ratePerSec}
                  onChange={(e) => setRatePerSec(Number(e.target.value))}
                  className="h-7 w-full cursor-pointer touch-pan-y accent-primary-500 disabled:cursor-not-allowed disabled:opacity-45 dark:accent-primary-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5">
                <div className="font-mono text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {engine.stats.allowed}
                </div>
                <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-200">
                  200 Allowed
                </div>
              </div>
              <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2.5">
                <div className="font-mono text-lg font-extrabold tabular-nums text-rose-700 dark:text-rose-300">
                  {engine.stats.blocked}
                </div>
                <div className="text-[11px] font-semibold text-rose-800 dark:text-rose-200">
                  429 Throttled
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
              <button
                type="button"
                onClick={() => sendRequests(1)}
                className="min-h-[44px] flex-1 touch-manipulation rounded-lg bg-primary-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary-600 active:scale-[0.99] dark:bg-primary-400 dark:text-gray-950 dark:hover:bg-primary-300"
              >
                +1 Req
              </button>
              <button
                type="button"
                onClick={() => sendRequests(5)}
                className="min-h-[44px] flex-1 touch-manipulation rounded-lg border border-primary-500/40 bg-primary-500/10 px-3 py-2 text-xs font-semibold text-primary-600 transition hover:bg-primary-500/15 active:scale-[0.99] dark:border-primary-400/40 dark:bg-primary-400/15 dark:text-primary-300"
              >
                Burst (5)
              </button>
              <button
                type="button"
                aria-pressed={autoTraffic}
                onClick={() => {
                  setEngine((prev) => ({ ...prev, boundaryNote: null }))
                  setAutoTraffic((prev) => !prev)
                }}
                className={`min-h-[44px] touch-manipulation rounded-lg border px-3 py-1.5 text-xs font-semibold transition sm:min-h-[42px] ${
                  autoTraffic
                    ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/50 dark:bg-emerald-400/15 dark:text-emerald-300'
                    : 'border-gray-200 bg-gray-50 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200'
                }`}
              >
                {autoTraffic ? 'Pause' : 'Auto'}
              </button>
              <button
                type="button"
                onClick={() => resetSimulation(capacity)}
                className="min-h-[44px] touch-manipulation rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 transition hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:text-white sm:min-h-[42px]"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        <div aria-live="polite" className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
            Recent Traffic Log
          </div>
          {engine.events.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-200 px-4 py-4 text-center text-xs text-gray-600 dark:border-gray-800 dark:text-gray-400">
              Hit <strong>+1 Req</strong>, <strong>Burst (5)</strong>, or run the{' '}
              <strong>Boundary Bug</strong> experiment above!
            </p>
          ) : (
            <div className="grid gap-1.5 sm:grid-cols-2">
              {engine.events.map((ev) => (
                <div
                  key={ev.id}
                  className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 text-xs ${
                    ev.allowed
                      ? 'border-emerald-500/25 bg-emerald-500/5 text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-200'
                      : 'border-rose-500/25 bg-rose-500/5 text-rose-800 dark:border-rose-400/25 dark:bg-rose-400/10 dark:text-rose-200'
                  }`}
                >
                  <span className="shrink-0 font-mono font-semibold tabular-nums">
                    #{ev.id} · {ev.allowed ? '200 OK' : '429'}
                  </span>
                  <span className="min-w-0 truncate text-[11px] tabular-nums opacity-90">
                    {ev.reason} ({(ev.simMs / 1000).toFixed(1)}s)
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
