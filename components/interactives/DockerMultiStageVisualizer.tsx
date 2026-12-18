'use client'

import { useState } from 'react'

type Runtime = 'node' | 'go'
type Strategy = 'single-full' | 'single-slim' | 'multi-slim' | 'multi-minimal'

interface Layer {
  name: string
  mb: number
  kept: boolean
  note: string
}

interface BuildProfile {
  label: string
  base: string
  summary: string
  layers: Layer[]
  hasShell: boolean
  hasPkgMgr: boolean
  hasCompiler: boolean
  runsNonRoot: boolean
}

const PROFILES: Record<Runtime, Record<Strategy, BuildProfile>> = {
  node: {
    'single-full': {
      label: 'Single-stage (node:22)',
      base: 'node:22',
      summary: 'Ships Debian build tools, git, compilers, TypeScript, and devDependencies to prod.',
      layers: [
        { name: 'Debian OS + gcc / python / git', mb: 340, kept: true, note: 'Unneeded in prod' },
        { name: 'Node.js runtime + npm', mb: 115, kept: true, note: 'Needed to run JS' },
        { name: 'node_modules (dev + prod)', mb: 210, kept: true, note: 'Includes TS/ESLint' },
        { name: 'Source TS + compiled dist/', mb: 15, kept: true, note: 'Only dist/ is needed' },
      ],
      hasShell: true,
      hasPkgMgr: true,
      hasCompiler: true,
      runsNonRoot: false,
    },
    'single-slim': {
      label: 'Single-stage (node:22-slim)',
      base: 'node:22-slim',
      summary: 'Drops Debian build tools, though devDependencies & npm still end up in production.',
      layers: [
        { name: 'Debian slim base', mb: 80, kept: true, note: 'Smaller base OS' },
        { name: 'Node.js runtime + npm', mb: 115, kept: true, note: 'Needed to run JS' },
        { name: 'node_modules (dev + prod)', mb: 185, kept: true, note: 'Still carries dev deps' },
        { name: 'Source + dist/', mb: 15, kept: true, note: 'Build files remain' },
      ],
      hasShell: true,
      hasPkgMgr: true,
      hasCompiler: false,
      runsNonRoot: false,
    },
    'multi-slim': {
      label: 'Multi-stage (slim)',
      base: 'node:22-slim',
      summary: 'Builds in Stage 1, copies only production node_modules and compiled dist/ to prod.',
      layers: [
        { name: 'Stage 1: Build SDK + devDeps', mb: 540, kept: false, note: 'Discarded!' },
        { name: 'Debian slim base', mb: 80, kept: true, note: 'Minimal libc support' },
        { name: 'Node.js runtime', mb: 95, kept: true, note: 'Executes compiled JS' },
        { name: 'Prod node_modules + dist/', mb: 42, kept: true, note: 'Runtime-only files' },
      ],
      hasShell: true,
      hasPkgMgr: true,
      hasCompiler: false,
      runsNonRoot: true,
    },
    'multi-minimal': {
      label: 'Multi-stage (distroless)',
      base: 'gcr.io/distroless/nodejs22-debian12:nonroot',
      summary: 'No shell, no npm, no package manager—ships strictly runtime + your app bundle.',
      layers: [
        { name: 'Stage 1: Build SDK + devDeps', mb: 540, kept: false, note: 'Discarded!' },
        { name: 'Distroless base (nonroot)', mb: 38, kept: true, note: 'No /bin/sh or apt' },
        { name: 'Node.js runtime binary', mb: 82, kept: true, note: 'Stripped runtime' },
        { name: 'Prod node_modules + dist/', mb: 35, kept: true, note: 'Your shipped app' },
      ],
      hasShell: false,
      hasPkgMgr: false,
      hasCompiler: false,
      runsNonRoot: true,
    },
  },
  go: {
    'single-full': {
      label: 'Single-stage (golang:1.23)',
      base: 'golang:1.23',
      summary: 'Carries the entire Go toolchain, stdlib sources, and module cache into production.',
      layers: [
        { name: 'Debian OS + gcc / git', mb: 340, kept: true, note: 'Build-only tooling' },
        { name: 'Go compiler & stdlib', mb: 240, kept: true, note: 'Not needed at runtime' },
        { name: 'Go module download cache', mb: 165, kept: true, note: 'Wasted disk & pull time' },
        { name: 'Compiled Go binary', mb: 14, kept: true, note: 'Only thing prod needs!' },
      ],
      hasShell: true,
      hasPkgMgr: true,
      hasCompiler: true,
      runsNonRoot: false,
    },
    'single-slim': {
      label: 'Single-stage (golang:alpine)',
      base: 'golang:1.23-alpine',
      summary: 'Alpine shrinks the OS, yet the Go compiler and cached source modules stay shipped.',
      layers: [
        { name: 'Alpine Linux base', mb: 8, kept: true, note: 'Tiny musl OS' },
        { name: 'Go compiler & stdlib', mb: 235, kept: true, note: 'Still shipped to prod' },
        { name: 'Go module cache', mb: 150, kept: true, note: 'Unused at runtime' },
        { name: 'Compiled Go binary', mb: 14, kept: true, note: 'Your API server' },
      ],
      hasShell: true,
      hasPkgMgr: true,
      hasCompiler: true,
      runsNonRoot: false,
    },
    'multi-slim': {
      label: 'Multi-stage (alpine)',
      base: 'alpine:3.21',
      summary:
        'Compiles in Stage 1, copies only the static binary into Alpine (keeps shell for debug).',
      layers: [
        { name: 'Stage 1: Go SDK + mod cache', mb: 745, kept: false, note: 'Discarded!' },
        { name: 'Alpine Linux + ca-certs', mb: 9, kept: true, note: 'Shell & TLS roots' },
        { name: 'Compiled static binary', mb: 14, kept: true, note: 'Your API server' },
      ],
      hasShell: true,
      hasPkgMgr: true,
      hasCompiler: false,
      runsNonRoot: true,
    },
    'multi-minimal': {
      label: 'Multi-stage (scratch)',
      base: 'scratch',
      summary:
        'Empty base image—just CA certificates + one static binary. Nearly zero attack surface.',
      layers: [
        { name: 'Stage 1: Go SDK + mod cache', mb: 745, kept: false, note: 'Discarded!' },
        { name: 'ca-certificates.crt', mb: 1, kept: true, note: 'HTTPS outbound trust' },
        { name: 'Compiled static binary', mb: 14, kept: true, note: 'Nothing else inside!' },
      ],
      hasShell: false,
      hasPkgMgr: false,
      hasCompiler: false,
      runsNonRoot: true,
    },
  },
}

const STRATEGIES: { id: Strategy; short: string }[] = [
  { id: 'single-full', short: 'Single (Full)' },
  { id: 'single-slim', short: 'Single (Slim)' },
  { id: 'multi-slim', short: 'Multi-Stage' },
  { id: 'multi-minimal', short: 'Minimal / Scratch' },
]

export default function DockerMultiStageVisualizer() {
  const [runtime, setRuntime] = useState<Runtime>('node')
  const [strategy, setStrategy] = useState<Strategy>('multi-minimal')

  const profile = PROFILES[runtime][strategy]
  const baselineMb = PROFILES[runtime]['single-full'].layers.reduce((sum, l) => sum + l.mb, 0)
  const shippedMb = profile.layers.filter((l) => l.kept).reduce((sum, l) => sum + l.mb, 0)
  const discardedMb = profile.layers.filter((l) => !l.kept).reduce((sum, l) => sum + l.mb, 0)
  const savingsPct = Math.round(((baselineMb - shippedMb) / baselineMb) * 100)

  return (
    <section
      aria-label="Interactive Docker Multi-Stage Layer Visualizer"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-col gap-2.5 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            Compare Shipped vs. Discarded Image Layers
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:flex">
          {(
            [
              ['node', 'Node.js API'],
              ['go', 'Go API'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={runtime === id}
              onClick={() => setRuntime(id)}
              className={`min-h-[40px] touch-manipulation rounded-md border px-3 py-1 text-xs font-semibold transition sm:min-h-0 ${
                runtime === id
                  ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                  : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5 p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {STRATEGIES.map((st) => {
            const active = strategy === st.id
            return (
              <button
                key={st.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStrategy(st.id)}
                className={`min-h-[42px] touch-manipulation rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition active:scale-[0.99] sm:min-h-0 ${
                  active
                    ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
                }`}
              >
                {st.short}
              </button>
            )
          })}
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <div className="min-w-0 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 text-center">
            <div className="font-mono text-lg font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300 sm:text-xl">
              ~{shippedMb} MB
            </div>
            <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-200">
              Final Image
            </div>
          </div>
          <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-3 text-center dark:border-gray-800 dark:bg-gray-950/70">
            <div className="font-mono text-lg font-extrabold tabular-nums text-gray-700 dark:text-gray-300 sm:text-xl">
              {discardedMb > 0 ? `~${discardedMb} MB` : '0 MB'}
            </div>
            <div className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
              Discarded
            </div>
          </div>
          <div className="min-w-0 rounded-xl border border-primary-500/35 bg-primary-500/10 p-3 text-center dark:border-primary-400/35 dark:bg-primary-400/10">
            <div className="font-mono text-lg font-extrabold tabular-nums text-primary-700 dark:text-primary-300 sm:text-xl">
              {savingsPct > 0 ? `-${savingsPct}%` : 'Baseline'}
            </div>
            <div className="text-[11px] font-semibold text-primary-800 dark:text-primary-200">
              vs. Full
            </div>
          </div>
        </div>

        {/* Layer Stack */}
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold text-gray-900 dark:text-gray-100">
              FROM{' '}
              <span className="break-all text-primary-600 dark:text-primary-400">
                {profile.base}
              </span>
            </span>
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              Representative sizes
            </span>
          </div>

          <p className="text-xs leading-relaxed text-gray-600 dark:text-gray-300">
            {profile.summary}
          </p>

          <div className="space-y-2.5 pt-1">
            {profile.layers.map((layer) => {
              const widthPct = Math.max(4, Math.min(100, Math.round((layer.mb / baselineMb) * 100)))
              return (
                <div
                  key={layer.name}
                  className={`rounded-lg border p-3 ${
                    layer.kept
                      ? 'border-gray-200 bg-[#fcfbf8] dark:border-gray-800 dark:bg-gray-900/70'
                      : 'border-dashed border-gray-300 bg-gray-50/60 opacity-65 dark:border-gray-700 dark:bg-gray-900/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        layer.kept
                          ? 'text-gray-900 dark:text-gray-100'
                          : 'text-gray-600 line-through dark:text-gray-400'
                      }`}
                    >
                      {layer.name}
                    </span>
                    <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          layer.kept
                            ? 'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
                            : 'bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        {layer.kept ? 'Shipped' : 'Dropped'}
                      </span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        ~{layer.mb} MB
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200/80 dark:bg-gray-800">
                    <div
                      className={`h-full transition-[width] duration-200 ${
                        layer.kept
                          ? 'bg-primary-500 dark:bg-primary-400'
                          : 'bg-gray-400 dark:bg-gray-600'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                  <div className="mt-1 text-[11px] text-gray-600 dark:text-gray-400">
                    {layer.note}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Security & Attack Surface Grid */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            {
              label: 'Shell (/bin/sh)',
              bad: profile.hasShell,
              okText: 'Removed',
              badText: 'Present',
            },
            {
              label: 'Package manager',
              bad: profile.hasPkgMgr,
              okText: 'Removed',
              badText: 'Present',
            },
            {
              label: 'Compiler / SDK',
              bad: profile.hasCompiler,
              okText: 'Removed',
              badText: 'Present',
            },
            {
              label: 'Runtime user',
              bad: !profile.runsNonRoot,
              okText: 'Non-root',
              badText: 'root',
            },
          ].map((item) => (
            <div
              key={item.label}
              className={`min-w-0 rounded-lg border px-3 py-2 text-xs ${
                item.bad
                  ? 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-200'
                  : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-900 dark:border-emerald-400/35 dark:bg-emerald-400/10 dark:text-emerald-200'
              }`}
            >
              <div className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
                {item.label}
              </div>
              <div className="mt-0.5 font-mono font-bold">
                {item.bad ? item.badText : item.okText}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
