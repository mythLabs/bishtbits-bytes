'use client'

import { useState } from 'react'
import Link from '@/components/Link'

type ScenarioId = 'banking' | 'fraud' | 'session' | 'catalog' | 'iot'

interface ScenarioStep {
  title: string
  detail: string
  cost: string
}

interface Scenario {
  id: ScenarioId
  label: string
  prompt: string
  leftTitle: string
  leftBadge: string
  leftTone: 'good' | 'warn'
  leftSteps: ScenarioStep[]
  leftLatency: string
  rightTitle: string
  rightBadge: string
  rightTone: 'good' | 'warn'
  rightSteps: ScenarioStep[]
  rightLatency: string
  takeaway: string
  articleHref: string
  articleLabel: string
}

const SCENARIOS: Scenario[] = [
  {
    id: 'banking',
    label: 'Bank Transfer ($100 A → B)',
    prompt: 'Subtract $100 from Alice and add $100 to Bob. Crash halfway must NOT lose money.',
    leftTitle: 'SQL (PostgreSQL Transaction)',
    leftBadge: 'ACID Winner',
    leftTone: 'good',
    leftSteps: [
      {
        title: '1. BEGIN',
        detail: 'Start atomic transaction + row locks on Alice & Bob',
        cost: '0.2 ms',
      },
      {
        title: '2. CHECK & UPDATE',
        detail: 'Verify balance >= $100, debit A, credit B together',
        cost: '1.1 ms',
      },
      {
        title: '3. COMMIT',
        detail: 'Both changes appear together—or neither does',
        cost: '0.8 ms',
      },
    ],
    leftLatency: '~2.1 ms · Guaranteed consistent',
    rightTitle: 'Basic NoSQL (2 Separate Writes)',
    rightBadge: 'Risky Without Workarounds',
    rightTone: 'warn',
    rightSteps: [
      { title: '1. Update Alice', detail: 'Subtract $100 from Alice document', cost: '1.0 ms' },
      {
        title: '2. Server crashes here!',
        detail: 'Power drops before Bob is updated',
        cost: 'BOOM',
      },
      {
        title: '3. Money vanished',
        detail: '$100 left Alice and never reached Bob',
        cost: 'Broken',
      },
    ],
    rightLatency: 'Needs multi-step sagas or ACID transactions',
    takeaway:
      'Whenever two records MUST succeed or fail together (money, inventory, seats), SQL ACID transactions save you from ugly compensation bugs.',
    articleHref: '/blog/sql-vs-nosql#1-core-banking-ledgers--double-entry-accounting',
    articleLabel: 'Read #1 Core Banking Ledgers',
  },
  {
    id: 'fraud',
    label: '4-Hop Fraud Ring Search',
    prompt: 'Find if User A shares a device/card with anyone 4 connections away.',
    leftTitle: 'SQL (Repeated Self-JOINs)',
    leftBadge: 'Slow at 4+ Hops',
    leftTone: 'warn',
    leftSteps: [
      {
        title: '1. Hop 1–2 JOIN',
        detail: 'Scan index for Alice → devices → other users',
        cost: '12 ms',
      },
      {
        title: '2. Hop 3–4 JOIN',
        detail: 'Intermediate table explodes with thousands of rows',
        cost: '450 ms',
      },
      { title: '3. Sort & Dedupe', detail: 'CPU spikes scanning huge join sets', cost: '900+ ms' },
    ],
    leftLatency: '~1,360 ms · Gets worse as graph grows',
    rightTitle: 'Graph DB (Neo4j / Neptune)',
    rightBadge: 'Hop Winner',
    rightTone: 'good',
    rightSteps: [
      { title: '1. Jump to Alice node', detail: 'O(1) pointer lookup in graph', cost: '0.3 ms' },
      {
        title: '2. Follow pointers 4 hops',
        detail: 'Walks direct memory edges—no table scans',
        cost: '2.4 ms',
      },
      {
        title: '3. Return ring',
        detail: 'Speed depends on neighbors, not total DB size',
        cost: '0.5 ms',
      },
    ],
    rightLatency: '~3.2 ms · Constant per-hop speed',
    takeaway:
      'SQL joins 1–2 hops great, but 4–6+ relationship hops explode exponentially. Graph DBs follow direct pointers instead.',
    articleHref: '/blog/sql-vs-nosql#28-financial-fraud-rings--anti-money-laundering-aml',
    articleLabel: 'Read #28 Fraud Rings & AML',
  },
  {
    id: 'session',
    label: 'Auth Session Check (< 1 ms)',
    prompt: 'Validate session_abc on every API call at 100,000 req/sec.',
    leftTitle: 'SQL (Disk-Backed Table)',
    leftBadge: 'Heavy Under 100k RPS',
    leftTone: 'warn',
    leftSteps: [
      {
        title: '1. Parse & Plan SQL',
        detail: 'Connection pool + query planner overhead',
        cost: '0.6 ms',
      },
      { title: '2. B-Tree Lookup', detail: 'Find session row + check expires_at', cost: '1.5 ms' },
      {
        title: '3. Cleanup Job',
        detail: 'Needs periodic DELETE for expired sessions',
        cost: 'Extra I/O',
      },
    ],
    leftLatency: '~2.1 ms · Harder to scale to 100k RPS',
    rightTitle: 'Key-Value (Valkey / Redis)',
    rightBadge: '< 1 ms Winner',
    rightTone: 'good',
    rightSteps: [
      {
        title: '1. GET session_abc',
        detail: 'Direct hash lookup in RAM—zero SQL parsing',
        cost: '0.2 ms',
      },
      { title: '2. Native TTL', detail: 'Auto-expires silently when session ends', cost: '0 ms' },
      { title: '3. Done', detail: 'Minimal CPU per request', cost: '0.1 ms' },
    ],
    rightLatency: '~0.3 ms · Built for hot key lookups',
    takeaway:
      'Keep source-of-truth users in SQL, and put ultra-hot temporary keys (sessions, rate limits, leaderboards) in RAM-backed Key-Value.',
    articleHref: '/blog/sql-vs-nosql#12-user-sessions--auth-token-cache',
    articleLabel: 'Read #12 User Sessions',
  },
  {
    id: 'catalog',
    label: 'Mixed Product Catalog',
    prompt: 'Store Laptops (RAM, CPU), Shoes (Size, Sole), and Books (ISBN) in one catalog.',
    leftTitle: 'Rigid SQL Tables (EAV)',
    leftBadge: 'Awkward Schema',
    leftTone: 'warn',
    leftSteps: [
      {
        title: '1. Fetch Base Product',
        detail: 'Read title & price from products table',
        cost: '1.0 ms',
      },
      {
        title: '2. Join Attribute Rows',
        detail: 'Stitch 12 key-value attribute rows back into JSON',
        cost: '4.5 ms',
      },
      {
        title: '3. Schema Friction',
        detail: 'Adding new product types takes migrations or sparse NULLs',
        cost: 'Slow dev',
      },
    ],
    leftLatency: '~5.5 ms (Note: Postgres JSONB solves most of this!)',
    rightTitle: 'Document DB (MongoDB / JSON)',
    rightBadge: 'Flexible Shape Winner',
    rightTone: 'good',
    rightSteps: [
      {
        title: '1. Single Doc Fetch',
        detail: 'Read complete nested product JSON in one trip',
        cost: '1.1 ms',
      },
      {
        title: '2. Flexible Attributes',
        detail: 'Laptops and Shoes each carry their own fields',
        cost: '0 ms',
      },
      {
        title: '3. Indexed Filters',
        detail: 'Still query/filter inside nested attributes',
        cost: '0.4 ms',
      },
    ],
    rightLatency: '~1.5 ms · Zero schema migrations',
    takeaway:
      'When every item has a wildly different nested shape, Document DBs (or PostgreSQL JSONB!) eliminate multi-table stitching.',
    articleHref: '/blog/sql-vs-nosql#19-e-commerce-product-catalogs-with-mixed-attributes',
    articleLabel: 'Read #19 Product Catalogs',
  },
  {
    id: 'iot',
    label: '1M IoT GPS Pings / Min',
    prompt: 'Ingest millions of sensor pings and fetch the last hour for Truck #42.',
    leftTitle: 'Single Primary SQL B-Tree',
    leftBadge: 'Write Bottleneck',
    leftTone: 'warn',
    leftSteps: [
      {
        title: '1. Random B-Tree Inserts',
        detail: 'Rebalances indexes on disk for every ping',
        cost: 'High IOPS',
      },
      {
        title: '2. Table Bloat',
        detail: 'Indexes grow huge; vacuuming competes with writes',
        cost: 'Contention',
      },
      {
        title: '3. Range Scan',
        detail: 'Works until a single primary hits disk/CPU ceiling',
        cost: 'Hits wall',
      },
    ],
    leftLatency: 'Works early, bottlenecks at massive write scale',
    rightTitle: 'Wide-Column (ScyllaDB / Cassandra)',
    rightBadge: 'Write Stream Winner',
    rightTone: 'good',
    rightSteps: [
      {
        title: '1. Route by Partition',
        detail: 'Hash(truck_42) picks the exact shard node',
        cost: '0.2 ms',
      },
      {
        title: '2. Append to LSM-Tree',
        detail: 'Sequential memory/disk append—no B-Tree locks',
        cost: '0.4 ms',
      },
      {
        title: '3. Time-Sorted Slice',
        detail: 'Pings already sorted by timestamp on disk',
        cost: '0.8 ms',
      },
    ],
    rightLatency: '~1.4 ms · Scales linearly across nodes',
    takeaway:
      'Wide-Column stores sacrifice arbitrary JOINs so writes can append sequentially across dozens of shards at massive scale.',
    articleHref: '/blog/sql-vs-nosql#25-fleet-gps--smart-meter-time-series-data',
    articleLabel: 'Read #25 Fleet GPS & IoT',
  },
]

export default function DatabasePicker() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>('banking')
  const [activeStep, setActiveStep] = useState<number>(3)

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]

  const renderTrack = (
    title: string,
    badge: string,
    tone: 'good' | 'warn',
    steps: ScenarioStep[],
    latency: string
  ) => (
    <div
      className={`flex min-w-0 flex-col justify-between rounded-xl border p-4 ${
        tone === 'good'
          ? 'border-emerald-500/40 bg-emerald-500/5 dark:border-emerald-400/40 dark:bg-emerald-400/10'
          : 'border-rose-500/35 bg-rose-500/5 dark:border-rose-400/35 dark:bg-rose-400/10'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-gray-900 dark:text-gray-100">
            {title}
          </h2>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              tone === 'good'
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300'
                : 'border-rose-500/30 bg-rose-500/15 text-rose-700 dark:border-rose-400/30 dark:text-rose-300'
            }`}
          >
            {badge}
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {steps.map((st, idx) => {
            const visible = idx < activeStep
            return (
              <div
                key={st.title}
                className={`rounded-lg border px-3 py-2 text-xs transition-opacity duration-150 ${
                  visible
                    ? 'border-gray-200 bg-white opacity-100 dark:border-gray-800 dark:bg-gray-950/75'
                    : 'border-dashed border-gray-200/70 bg-transparent opacity-35 dark:border-gray-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-semibold text-gray-900 dark:text-gray-100">
                  <span className="min-w-0">{st.title}</span>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-gray-600 dark:text-gray-400">
                    {st.cost}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-400">{st.detail}</p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-3 border-t border-gray-200/70 pt-2.5 font-mono text-[11px] font-semibold text-gray-700 dark:border-gray-800 dark:text-gray-300">
        {latency}
      </div>
    </div>
  )

  return (
    <section
      aria-label="Interactive SQL vs NoSQL Execution Visualizer"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            Race Real Queries: SQL vs. NoSQL Side by Side
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveStep((prev) => (prev >= 3 ? 1 : prev + 1))}
            className="min-h-[40px] touch-manipulation rounded-md bg-primary-500 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-primary-600 active:scale-[0.99] dark:bg-primary-400 dark:text-gray-950 sm:min-h-0"
          >
            {activeStep >= 3 ? 'Replay Step 1' : `Next Step (${activeStep + 1}/3)`}
          </button>
          <button
            type="button"
            onClick={() => setActiveStep(3)}
            className="min-h-[40px] touch-manipulation rounded-md border border-gray-200 bg-white px-2.5 py-1 text-[11px] font-medium text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 sm:min-h-0"
          >
            Show All
          </button>
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((item) => {
            const active = item.id === scenarioId
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setScenarioId(item.id)
                  setActiveStep(3)
                }}
                className={`min-h-[42px] touch-manipulation rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 ${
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

        <p className="rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-xs text-gray-700 dark:border-gray-800 dark:bg-gray-950/60 dark:text-gray-300">
          <strong className="text-gray-900 dark:text-gray-100">Challenge:</strong> {scenario.prompt}
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          {renderTrack(
            scenario.leftTitle,
            scenario.leftBadge,
            scenario.leftTone,
            scenario.leftSteps,
            scenario.leftLatency
          )}
          {renderTrack(
            scenario.rightTitle,
            scenario.rightBadge,
            scenario.rightTone,
            scenario.rightSteps,
            scenario.rightLatency
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 text-xs dark:border-gray-800 dark:bg-gray-950/60">
          <p className="max-w-2xl leading-relaxed text-gray-700 dark:text-gray-300">
            <strong className="text-gray-900 dark:text-gray-100">Takeaway:</strong>{' '}
            {scenario.takeaway}
          </p>
          <Link
            href={scenario.articleHref}
            className="inline-flex min-h-[42px] w-full shrink-0 touch-manipulation items-center justify-center rounded-md border border-gray-200 bg-gray-50 px-3 py-1 font-semibold text-primary-600 transition hover:border-primary-500 dark:border-gray-700 dark:bg-gray-800 dark:text-primary-300 sm:min-h-0 sm:w-auto"
          >
            {scenario.articleLabel} &rarr;
          </Link>
        </div>
      </div>
    </section>
  )
}
