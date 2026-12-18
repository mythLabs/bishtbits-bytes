'use client'

import { useState } from 'react'

type KeyAlgo = 'P-256' | 'P-384' | 'RSA'
type SimDate = 'today' | 'jan15' | 'feb23' | 'mar15'

interface ChainPreset {
  label: string
  root: KeyAlgo
  intermediate: KeyAlgo
  leaf: KeyAlgo
  note: string
}

const CHAIN_PRESETS: ChainPreset[] = [
  {
    label: 'AWS ACM (P-256 / Root CA 3)',
    root: 'P-256',
    intermediate: 'P-256',
    leaf: 'P-256',
    note: 'Amazon Root CA 3 uses P-256 — breaks Windows first (Feb 23) then browsers (Mar 15).',
  },
  {
    label: 'AWS ACM (P-384 / Root CA 4)',
    root: 'P-384',
    intermediate: 'P-384',
    leaf: 'P-384',
    note: 'Amazon Root CA 4 uses P-384 — clears all 2027 cutoffs cleanly.',
  },
  {
    label: 'Google GTS WE1 (Old)',
    root: 'P-384',
    intermediate: 'P-256',
    leaf: 'P-256',
    note: 'Classic trap! Root is P-384, but WE1 intermediate is P-256 — browsers reject the whole chain.',
  },
  {
    label: 'Google GTS WE6 (New)',
    root: 'P-384',
    intermediate: 'P-384',
    leaf: 'P-384',
    note: 'GTS migrated default ECDSA issuance from WE1 (P-256) to WE6 (P-384).',
  },
  {
    label: "Let's Encrypt (Default)",
    root: 'P-384',
    intermediate: 'P-384',
    leaf: 'P-256',
    note: "Roots/intermediates are P-384 so March 15 passes, though Let's Encrypt now recommends P-384 leaf keys too.",
  },
  {
    label: 'Default RSA-2048',
    root: 'RSA',
    intermediate: 'RSA',
    leaf: 'RSA',
    note: 'Standard RSA chains are unaffected by the 2027 P-256 CA cutoff.',
  },
]

const TIMELINE: { id: SimDate; date: string; event: string }[] = [
  { id: 'today', date: 'Dec 2026', event: 'Today (Warning phase)' },
  { id: 'jan15', date: 'Jan 15, 2027', event: 'Apple bars P-256 CA signing' },
  { id: 'feb23', date: 'Feb 23, 2027', event: 'Windows drops P-256 roots' },
  { id: 'mar15', date: 'Mar 15, 2027', event: 'Browsers block P-256 CAs' },
]

const KEY_CYCLE: KeyAlgo[] = ['P-256', 'P-384', 'RSA']

function nextKey(current: KeyAlgo): KeyAlgo {
  return KEY_CYCLE[(KEY_CYCLE.indexOf(current) + 1) % KEY_CYCLE.length]
}

export default function TlsReadinessChecker() {
  const [rootKey, setRootKey] = useState<KeyAlgo>('P-384')
  const [interKey, setInterKey] = useState<KeyAlgo>('P-256')
  const [leafKey, setLeafKey] = useState<KeyAlgo>('P-256')
  const [simDate, setSimDate] = useState<SimDate>('mar15')
  const [hybridPqc, setHybridPqc] = useState(true)
  const [privatePki, setPrivatePki] = useState(false)

  const caHasP256 = rootKey === 'P-256' || interKey === 'P-256'
  const brokenLink =
    rootKey === 'P-256' && interKey === 'P-256'
      ? 'Root CA & Intermediate CA'
      : rootKey === 'P-256'
        ? 'Root CA'
        : interKey === 'P-256'
          ? 'Intermediate CA'
          : null

  const browsersBlocked = !privatePki && simDate === 'mar15' && caHasP256
  const windowsBlocked =
    !privatePki &&
    ((simDate === 'feb23' && rootKey === 'P-256') || (simDate === 'mar15' && caHasP256))
  const appleIssuanceBlocked = !privatePki && simDate !== 'today' && caHasP256
  const iotWarning = rootKey === 'P-384' || interKey === 'P-384' || leafKey === 'P-384'

  const activePreset = CHAIN_PRESETS.find(
    (p) => p.root === rootKey && p.intermediate === interKey && p.leaf === leafKey
  )

  const renderKeyCard = (
    step: string,
    role: string,
    analogy: string,
    value: KeyAlgo,
    onCycle: () => void,
    isFailing: boolean
  ) => {
    const keyBadge =
      value === 'P-256'
        ? 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:border-rose-400/40 dark:bg-rose-400/15 dark:text-rose-300'
        : value === 'P-384'
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-300'
          : 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'

    return (
      <button
        type="button"
        onClick={onCycle}
        className={`group flex min-w-0 touch-manipulation flex-col justify-between rounded-xl border p-3.5 text-left transition active:scale-[0.99] sm:hover:-translate-y-0.5 ${
          isFailing
            ? 'border-rose-500 bg-rose-500/5 dark:border-rose-400 dark:bg-rose-400/10'
            : 'border-gray-200 bg-white hover:border-primary-500/50 dark:border-gray-800 dark:bg-gray-950/70 dark:hover:border-primary-400/50'
        }`}
      >
        <div className="flex w-full items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {step}
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold ${keyBadge}`}
          >
            {value}
          </span>
        </div>
        <div className="mt-2">
          <div className="text-xs font-bold text-gray-900 dark:text-gray-100">{role}</div>
          <div className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-400">{analogy}</div>
        </div>
        <div className="mt-2.5 text-[10px] font-semibold text-primary-600 group-hover:underline dark:text-primary-400">
          Tap to swap key &rarr;
        </div>
      </button>
    )
  }

  return (
    <section
      aria-label="Interactive 2027 TLS Chain and Time-Machine Simulator"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            Passport Chain + 2027 Time Machine
          </span>
        </div>
        <button
          type="button"
          aria-pressed={privatePki}
          onClick={() => setPrivatePki((p) => !p)}
          className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-[11px] font-semibold transition sm:min-h-0 ${
            privatePki
              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-400/15 dark:text-emerald-300'
              : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
          }`}
        >
          {privatePki ? 'Mode: Internal Private PKI' : 'Mode: Public Internet CA'}
        </button>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        {/* Real-World Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-semibold text-gray-600 dark:text-gray-400">
            Real-world chains:
          </span>
          {CHAIN_PRESETS.map((preset) => {
            const active = activePreset?.label === preset.label
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setRootKey(preset.root)
                  setInterKey(preset.intermediate)
                  setLeafKey(preset.leaf)
                }}
                className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-[11px] font-medium transition sm:min-h-0 ${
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

        {activePreset && (
          <p className="rounded-lg border border-sky-500/25 bg-sky-500/10 px-3.5 py-2 text-xs font-medium text-sky-900 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-200">
            {activePreset.note}
          </p>
        )}

        {/* Interactive 3-Link Passport Chain */}
        <div className="grid items-stretch gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {renderKeyCard(
            '1. Root CA',
            'Main Passport Office',
            'Pre-installed in Windows / OS / Browsers',
            rootKey,
            () => setRootKey(nextKey(rootKey)),
            !privatePki &&
              ((simDate === 'feb23' && rootKey === 'P-256') ||
                (simDate === 'mar15' && rootKey === 'P-256'))
          )}

          <div className="flex items-center justify-center py-1 font-mono text-xs font-bold text-gray-400 dark:text-gray-600">
            <span className="sm:hidden">&darr; signs</span>
            <span className="hidden sm:inline">&rarr;</span>
          </div>

          {renderKeyCard(
            '2. Intermediate CA',
            'Local Issuing Office',
            'Signs your website cert (e.g. GTS WE1)',
            interKey,
            () => setInterKey(nextKey(interKey)),
            !privatePki && simDate === 'mar15' && interKey === 'P-256'
          )}

          <div className="flex items-center justify-center py-1 font-mono text-xs font-bold text-gray-400 dark:text-gray-600">
            <span className="sm:hidden">&darr; signs</span>
            <span className="hidden sm:inline">&rarr;</span>
          </div>

          {renderKeyCard(
            '3. Server Leaf',
            'Your Site Passport',
            'Lives on CloudFront / ALB / Ingress',
            leafKey,
            () => setLeafKey(nextKey(leafKey)),
            false
          )}
        </div>

        {/* Time Machine Bar */}
        <div className="space-y-2 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              Time Machine: Pick a Date
            </span>
            <button
              type="button"
              aria-pressed={hybridPqc}
              onClick={() => setHybridPqc((p) => !p)}
              className={`min-h-[40px] touch-manipulation rounded-md border px-2.5 py-1 text-[11px] font-semibold transition sm:min-h-0 ${
                hybridPqc
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-300'
                  : 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              TLS 1.3 + Hybrid PQC Key Exchange: {hybridPqc ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TIMELINE.map((t) => {
              const active = simDate === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSimDate(t.id)}
                  className={`min-h-[56px] touch-manipulation rounded-lg border px-3 py-2 text-left transition active:scale-[0.99] sm:min-h-0 ${
                    active
                      ? 'border-primary-500 bg-primary-500/10 dark:border-primary-400 dark:bg-primary-400/15'
                      : 'border-gray-200 bg-[#fcfbf8] hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900/60'
                  }`}
                >
                  <div
                    className={`font-mono text-xs font-bold ${
                      active
                        ? 'text-primary-600 dark:text-primary-300'
                        : 'text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    {t.date}
                  </div>
                  <div className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-400">
                    {t.event}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Live Reaction Grid */}
        <div aria-live="polite" className="grid gap-3 sm:grid-cols-2">
          <div
            className={`min-w-0 rounded-xl border p-4 ${
              browsersBlocked
                ? 'border-rose-500/40 bg-rose-500/10 dark:border-rose-400/40 dark:bg-rose-400/15'
                : 'border-emerald-500/40 bg-emerald-500/10 dark:border-emerald-400/40 dark:bg-emerald-400/15'
            }`}
          >
            <div className="flex items-start justify-between gap-2 text-xs font-bold">
              <span className="text-gray-900 dark:text-gray-100">
                Chrome, Edge, Safari &amp; Firefox
              </span>
              <span
                className={`shrink-0 ${
                  browsersBlocked
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {browsersBlocked ? 'BLOCKED' : 'TRUSTED'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-700 dark:text-gray-300">
              {privatePki
                ? 'Internal private PKIs are exempt from public browser root-store rules.'
                : browsersBlocked
                  ? `Full-page security warning! Even if your leaf uses ${leafKey}, the ${brokenLink} uses P-256.`
                  : appleIssuanceBlocked
                    ? 'Still loads in browsers today, though CAs can no longer issue new P-256 certs under Apple Policy v2.1.'
                    : 'Passes! No P-256 CA keys remain in the chain, or the March 15 cutoff has not arrived yet.'}
            </p>
          </div>

          <div
            className={`min-w-0 rounded-xl border p-4 ${
              windowsBlocked
                ? 'border-rose-500/40 bg-rose-500/10 dark:border-rose-400/40 dark:bg-rose-400/15'
                : 'border-emerald-500/40 bg-emerald-500/10 dark:border-emerald-400/40 dark:bg-emerald-400/15'
            }`}
          >
            <div className="flex items-start justify-between gap-2 text-xs font-bold">
              <span className="text-gray-900 dark:text-gray-100">Windows OS / API Clients</span>
              <span
                className={`shrink-0 ${
                  windowsBlocked
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {windowsBlocked ? 'SILENT FAILURE' : 'TRUSTED'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-700 dark:text-gray-300">
              {privatePki
                ? 'Trusts your internal root certificate installed via enterprise policy.'
                : windowsBlocked
                  ? simDate === 'feb23'
                    ? 'Windows drops P-256 root trust on Feb 23, 2027 — 3 weeks before browsers show warnings!'
                    : 'Rejected by Windows + Edge/WebView2 because the CA chain contains P-256.'
                  : 'Windows API clients and background services validate this chain cleanly.'}
            </p>
          </div>

          <div
            className={`min-w-0 rounded-xl border p-4 ${
              iotWarning
                ? 'border-amber-500/40 bg-amber-500/10 dark:border-amber-400/40 dark:bg-amber-400/15'
                : 'border-emerald-500/40 bg-emerald-500/10 dark:border-emerald-400/40 dark:bg-emerald-400/15'
            }`}
          >
            <div className="flex items-start justify-between gap-2 text-xs font-bold">
              <span className="text-gray-900 dark:text-gray-100">Old IoT / Legacy Devices</span>
              <span
                className={`shrink-0 ${
                  iotWarning
                    ? 'text-amber-800 dark:text-amber-300'
                    : 'text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {iotWarning ? 'TEST FIRST' : 'COMPATIBLE'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-700 dark:text-gray-300">
              {iotWarning
                ? 'P-384 is great for modern clients, but very old embedded TLS stacks should be tested before switching (RSA-2048/3072 is safest for legacy gear).'
                : 'Virtually every legacy client handles RSA and P-256 leaf keys without issues.'}
            </p>
          </div>

          <div
            className={`min-w-0 rounded-xl border p-4 ${
              hybridPqc
                ? 'border-emerald-500/40 bg-emerald-500/10 dark:border-emerald-400/40 dark:bg-emerald-400/15'
                : 'border-amber-500/40 bg-amber-500/10 dark:border-amber-400/40 dark:bg-amber-400/15'
            }`}
          >
            <div className="flex items-start justify-between gap-2 text-xs font-bold">
              <span className="text-gray-900 dark:text-gray-100">
                Session Privacy (Quantum HNDL)
              </span>
              <span
                className={`shrink-0 ${
                  hybridPqc
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-amber-800 dark:text-amber-300'
                }`}
              >
                {hybridPqc ? 'PROTECTED' : 'AT RISK LATER'}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-700 dark:text-gray-300">
              {hybridPqc
                ? 'Even while certificates use P-384 or RSA, TLS 1.3 + ML-KEM protects recorded traffic from future quantum decryption!'
                : 'Without Hybrid PQC key exchange, traffic recorded today could be decrypted by future quantum computers.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
