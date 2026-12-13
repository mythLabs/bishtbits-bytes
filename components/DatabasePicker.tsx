'use client'

import { useState } from 'react'

type AcidNeed = 'yes' | 'no'
type DataShape = 'tables' | 'json' | 'stream' | 'graph'
type ScaleGoal = 'single' | 'global' | 'subms' | 'firehose'
type ExtraNeed = 'none' | 'ai' | 'analytics'

interface Preset {
  label: string
  acid: AcidNeed
  shape: DataShape
  scale: ScaleGoal
  extra: ExtraNeed
}

interface Recommendation {
  dbType: string
  badgeTone: 'sql' | 'nosql' | 'hybrid'
  engines: string[]
  why: string
  tradeoff: string
  extraTip?: string
  links: { label: string; href: string }[]
}

const PRESETS: Preset[] = [
  { label: 'Banking / Checkout', acid: 'yes', shape: 'tables', scale: 'single', extra: 'none' },
  { label: 'SaaS + AI Search', acid: 'yes', shape: 'tables', scale: 'single', extra: 'ai' },
  { label: 'Cache / Rate Limit', acid: 'no', shape: 'tables', scale: 'subms', extra: 'none' },
  { label: 'Catalog / CMS', acid: 'no', shape: 'json', scale: 'single', extra: 'none' },
  {
    label: 'Chat / IoT Stream',
    acid: 'no',
    shape: 'stream',
    scale: 'firehose',
    extra: 'analytics',
  },
  { label: 'Fraud / Friend Graph', acid: 'no', shape: 'graph', scale: 'single', extra: 'none' },
]

function buildExtraTip(extra: ExtraNeed, dbType: string): string | undefined {
  if (extra === 'ai') {
    if (dbType.startsWith('SQL')) {
      return 'AI Search: Use PostgreSQL pgvector (+ DiskANN/tsvector) so permissions and vectors stay in one transaction—no separate vector DB needed under ~100M vectors.'
    }
    if (dbType.includes('Document') || dbType.includes('Wide-Column')) {
      return 'AI Search: MongoDB hybrid search or Cassandra SAI HNSW can store vectors next to your documents/rows; use Qdrant/Pinecone/Milvus if scaling into billions.'
    }
    return 'AI Search: Store your embeddings in PostgreSQL (pgvector) or a dedicated engine (Qdrant / Pinecone) alongside metadata filters.'
  }
  if (extra === 'analytics') {
    return 'Reporting: Stream live changes via CDC / Zero-ETL into Apache Iceberg or Parquet and query with DuckDB or ClickHouse so heavy reports never slow down your app.'
  }
  return undefined
}

function getRecommendation(
  acid: AcidNeed,
  shape: DataShape,
  scale: ScaleGoal,
  extra: ExtraNeed
): Recommendation {
  let base: Recommendation

  if (acid === 'yes') {
    if (scale === 'global') {
      base = {
        dbType: 'Distributed SQL',
        badgeTone: 'sql',
        engines: ['Aurora DSQL', 'CockroachDB', 'Google Spanner'],
        why: 'Keeps strict multi-row transactions and SQL joins intact across multiple regions with zero replication lag.',
        tradeoff:
          'Confirming writes across distant regions adds network round-trip latency compared to a single primary.',
        links: [
          {
            label: '#1 Core Banking Ledgers',
            href: '#1-core-banking-ledgers--double-entry-accounting',
          },
          {
            label: '#6 Seat Booking Systems',
            href: '#6-flight-train--concert-seat-booking-systems',
          },
        ],
      }
    } else if (shape === 'graph') {
      base = {
        dbType: 'Hybrid: SQL + Graph',
        badgeTone: 'hybrid',
        engines: ['PostgreSQL + Neo4j', 'Spanner Graph'],
        why: 'Protects account balances and auth under strict SQL ACID rules while traversing 4-6+ relationship hops in milliseconds.',
        tradeoff:
          'Running two engines requires syncing via Transactional Outbox / CDC unless using a unified multi-model store.',
        links: [
          {
            label: '#28 Fraud Rings & AML',
            href: '#28-financial-fraud-rings--anti-money-laundering-aml',
          },
        ],
      }
    } else if (scale === 'subms') {
      base = {
        dbType: 'Hybrid: SQL + Key-Value Cache',
        badgeTone: 'hybrid',
        engines: ['PostgreSQL + Valkey / Redis'],
        why: 'Keeps money, inventory, and source-of-truth records safe in SQL while serving < 1 ms sessions, counters, and hot reads from RAM.',
        tradeoff:
          'You must manage cache invalidation or TTLs so stale values do not linger in memory.',
        links: [
          {
            label: '#10 Payment Idempotency',
            href: '#10-payment-idempotency--webhook-deduplication',
          },
          { label: '#12 User Sessions', href: '#12-user-sessions--auth-token-cache' },
          { label: '#13 API Rate Limiting', href: '#13-api-rate-limiting--distributed-counters' },
        ],
      }
    } else if (scale === 'firehose' || shape === 'stream') {
      base = {
        dbType: 'Hybrid: SQL + Wide-Column / Time-Series',
        badgeTone: 'hybrid',
        engines: ['PostgreSQL / TimescaleDB', 'PostgreSQL + ScyllaDB (via Outbox)'],
        why: 'Use TimescaleDB on Postgres for moderate streams, or pair SQL core billing/users with ScyllaDB/Cassandra for massive telemetry ingestion.',
        tradeoff:
          'Splitting into two stores adds operational overhead—only split once a single SQL primary hits write limits.',
        links: [
          {
            label: '#5 Billing & Metering',
            href: '#5-subscription-billing-usage-metering--invoicing',
          },
          { label: '#25 Fleet GPS & IoT', href: '#25-fleet-gps--smart-meter-time-series-data' },
        ],
      }
    } else if (shape === 'json') {
      base = {
        dbType: 'SQL with JSONB',
        badgeTone: 'sql',
        engines: ['PostgreSQL (JSONB + GIN + Virtual Columns)'],
        why: 'Gives you flexible JSON payloads alongside strict relational tables, foreign keys, and ACID transactions—no second database needed.',
        tradeoff:
          'Deeply polymorphic trees read and updated purely as documents can still feel simpler in a native document DB.',
        links: [
          { label: '#3 Multi-Tenant SaaS', href: '#3-multi-tenant-b2b-saas-core-application-data' },
          { label: '#21 Agent Memory State', href: '#21-user-preferences--ai-agent-memory-state' },
        ],
      }
    } else {
      base = {
        dbType: 'SQL (Relational)',
        badgeTone: 'sql',
        engines: ['PostgreSQL', 'MySQL / PlanetScale', 'Neon'],
        why: 'Best default for structured data: strict rules prevent bad writes, JOINs answer future questions, and WAIT FOR LSN keeps read replicas fresh.',
        tradeoff:
          'Very high write volume eventually requires read replicas, partitioning, or sharding (Citus / Vitess / Neki).',
        links: [
          {
            label: '#2 Inventory & Checkout',
            href: '#2-e-commerce-inventory-reservation--checkout',
          },
          {
            label: '#11 Job Queues (SKIP LOCKED)',
            href: '#11-transactional-background-job-queues-skip-locked',
          },
        ],
      }
    }
  } else if (shape === 'graph') {
    base = {
      dbType: 'NoSQL — Graph',
      badgeTone: 'nosql',
      engines: ['Neo4j', 'Amazon Neptune', 'Spanner Graph'],
      why: 'Nodes point directly to neighbors in memory/disk, making 3-6+ hop searches fast without slow recursive SQL self-joins.',
      tradeoff:
        'Very large graphs that outgrow one server RAM get slower when edge hops cross machines.',
      links: [
        {
          label: '#28 Fraud Rings & AML',
          href: '#28-financial-fraud-rings--anti-money-laundering-aml',
        },
        { label: '#29 People You May Know', href: '#29-social-connections--people-you-may-know' },
        {
          label: '#30 Dependency Maps',
          href: '#30-microservice-dependency-maps--supply-chain-impact',
        },
      ],
    }
  } else if (scale === 'subms') {
    base = {
      dbType: 'NoSQL — Key-Value',
      badgeTone: 'nosql',
      engines: ['Valkey', 'Redis', 'DynamoDB'],
      why: 'Built like a distributed dictionary for < 1 ms lookups, auto-expiring TTLs, rate counters, leaderboards, and live driver geo search.',
      tradeoff:
        'RAM-backed storage is costly per GB and cannot run arbitrary multi-table queries or joins.',
      links: [
        { label: '#12 User Sessions', href: '#12-user-sessions--auth-token-cache' },
        { label: '#14 Gaming Leaderboards', href: '#14-real-time-gaming-leaderboards' },
        {
          label: '#17 Live Driver Location',
          href: '#17-ride-sharing--food-delivery-live-driver-location',
        },
      ],
    }
  } else if (shape === 'stream' || scale === 'firehose') {
    base = {
      dbType: 'NoSQL — Wide-Column',
      badgeTone: 'nosql',
      engines: ['ScyllaDB (Tablets)', 'Apache Cassandra', 'DynamoDB'],
      why: 'Appends writes sequentially to LSM-Trees for huge write volume and fast time-ordered scans within a partition.',
      tradeoff:
        'You must model tables around upfront partition keys, and heavy deletes create tombstones until compaction.',
      links: [
        { label: '#23 Event Logs & Audits', href: '#23-high-volume-event-logs--audit-trails' },
        { label: '#24 Chat History & Feeds', href: '#24-chat-history--social-activity-feeds' },
        {
          label: '#27 Streaming Watch History',
          href: '#27-video-streaming-watch-history--continue-watching-sync',
        },
      ],
    }
  } else if (shape === 'json') {
    base = {
      dbType: 'NoSQL — Document',
      badgeTone: 'nosql',
      engines: ['MongoDB', 'DynamoDB', 'Firestore'],
      why: 'Loads whole nested JSON objects (catalogs, CMS trees, preferences) in one trip with zero schema migration downtime.',
      tradeoff:
        'App code must handle older document shapes, and updating duplicated fields requires background fan-out jobs.',
      links: [
        {
          label: '#19 Product Catalogs',
          href: '#19-e-commerce-product-catalogs-with-mixed-attributes',
        },
        {
          label: '#20 CMS & Page Builders',
          href: '#20-content-management-systems-cms--page-builders',
        },
        { label: '#21 Agent Memory State', href: '#21-user-preferences--ai-agent-memory-state' },
      ],
    }
  } else if (scale === 'global') {
    base = {
      dbType: 'NoSQL — Global Key-Value / Document',
      badgeTone: 'nosql',
      engines: ['DynamoDB Global Tables', 'Cloudflare KV'],
      why: 'Replicates key-value or JSON items globally with low local latency—and DynamoDB MRSC adds strong multi-region consistency when needed.',
      tradeoff:
        'Cross-entity joins are unsupported, and enabling MRSC adds cross-region write latency.',
      links: [
        { label: '#15 Feature Flags', href: '#15-feature-flags--edge-configuration' },
        { label: '#16 Global Shopping Carts', href: '#16-global-shopping-carts--checkout-state' },
        { label: '#18 URL Shortener', href: '#18-url-shortener--link-redirects' },
      ],
    }
  } else {
    base = {
      dbType: 'SQL (Pragmatic Default)',
      badgeTone: 'sql',
      engines: ['PostgreSQL', 'Neon', 'DynamoDB (if pure KV)'],
      why: 'Even without strict multi-row transactions, starting with PostgreSQL keeps queries flexible and avoids premature distributed complexity.',
      tradeoff:
        'If one feature later grows into a massive key-lookup hotspot, split only that slice to Redis or DynamoDB.',
      links: [
        { label: '#3 Multi-Tenant SaaS', href: '#3-multi-tenant-b2b-saas-core-application-data' },
        { label: '#18 URL Shortener', href: '#18-url-shortener--link-redirects' },
      ],
    }
  }

  return {
    ...base,
    extraTip: buildExtraTip(extra, base.dbType),
  }
}

export default function DatabasePicker() {
  const [acid, setAcid] = useState<AcidNeed>('yes')
  const [shape, setShape] = useState<DataShape>('tables')
  const [scale, setScale] = useState<ScaleGoal>('single')
  const [extra, setExtra] = useState<ExtraNeed>('none')

  const rec = getRecommendation(acid, shape, scale, extra)

  const badgeStyles =
    rec.badgeTone === 'sql'
      ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/30'
      : rec.badgeTone === 'hybrid'
        ? 'bg-sky-500/10 text-sky-700 border-sky-500/30 dark:bg-sky-400/15 dark:text-sky-300 dark:border-sky-400/30'
        : 'bg-primary-500/10 text-primary-600 border-primary-500/30 dark:bg-primary-400/15 dark:text-primary-300 dark:border-primary-400/30'

  return (
    <section
      aria-label="Interactive Database Picker"
      className="not-prose my-6 overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50/80 px-4 py-2.5 dark:border-gray-800 dark:bg-gray-900/90">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-700 dark:text-gray-200">
            Interactive Database Picker: Select Your Requirements
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-gray-600 dark:text-gray-400">Presets:</span>
          {PRESETS.map((preset) => {
            const active =
              acid === preset.acid &&
              shape === preset.shape &&
              scale === preset.scale &&
              extra === preset.extra
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setAcid(preset.acid)
                  setShape(preset.shape)
                  setScale(preset.scale)
                  setExtra(preset.extra)
                }}
                aria-pressed={active}
                className={`min-h-[36px] rounded-md border px-2.5 py-1 text-[11px] font-medium transition sm:min-h-0 sm:px-2 sm:py-0.5 ${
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

      <div className="space-y-4 p-4 sm:p-5">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              1. Data consistency &amp; safety
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'yes', label: 'Strict all-or-nothing (ACID)' },
                  { id: 'no', label: 'Fast / eventual is fine' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAcid(opt.id)}
                  aria-pressed={acid === opt.id}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                    acid === opt.id
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              2. Main data shape
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'tables', label: 'Tables & links' },
                  { id: 'json', label: 'Nested JSON' },
                  { id: 'stream', label: 'Time-ordered stream' },
                  { id: 'graph', label: 'Connected graph' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setShape(opt.id)}
                  aria-pressed={shape === opt.id}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                    shape === opt.id
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              3. Speed &amp; scale target
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'single', label: 'Standard / single region' },
                  { id: 'global', label: 'Global active-active' },
                  { id: 'subms', label: '< 1 ms cache / counters' },
                  { id: 'firehose', label: 'Massive write stream' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScale(opt.id)}
                  aria-pressed={scale === opt.id}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                    scale === opt.id
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-gray-800 dark:text-gray-200">
              4. AI or analytics needs
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'none', label: 'App queries only' },
                  { id: 'ai', label: 'Hybrid AI search' },
                  { id: 'analytics', label: 'Heavy BI / reporting' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setExtra(opt.id)}
                  aria-pressed={extra === opt.id}
                  className={`min-h-[38px] rounded-md border px-2.5 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                    extra === opt.id
                      ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div
          aria-live="polite"
          aria-atomic="true"
          className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-600 dark:text-gray-400">
                Suggested Database Type
              </div>
              <div className="mt-0.5 text-base font-bold text-gray-900 dark:text-gray-100">
                {rec.dbType}
              </div>
            </div>
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${badgeStyles}`}
            >
              {rec.engines.join(' · ')}
            </span>
          </div>

          <div className="mt-3 space-y-1.5 text-xs leading-relaxed text-gray-700 dark:text-gray-300">
            <p>
              <strong className="text-gray-900 dark:text-gray-100">Why it fits:</strong> {rec.why}
            </p>
            <p>
              <strong className="text-gray-900 dark:text-gray-100">Trade-off accepted:</strong>{' '}
              {rec.tradeoff}
            </p>
            {rec.extraTip && (
              <p className="rounded-md bg-gray-50 px-2.5 py-1.5 text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                <strong className="text-gray-900 dark:text-gray-100">
                  {rec.extraTip.split(':')[0]}:
                </strong>
                {rec.extraTip.slice(rec.extraTip.indexOf(':') + 1)}
              </p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-2.5 dark:border-gray-800">
            <span className="text-[11px] font-medium text-gray-600 dark:text-gray-400">
              Matching use cases below:
            </span>
            {rec.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="inline-flex min-h-[36px] items-center rounded border border-gray-200 bg-gray-50 px-2.5 py-1 text-[11px] font-medium text-primary-600 transition hover:border-primary-500 dark:border-gray-700 dark:bg-gray-800 dark:text-primary-300 sm:min-h-0 sm:px-2 sm:py-0.5"
              >
                {link.label} <span aria-hidden="true">&darr;</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
