'use client'

import { useState } from 'react'

type Strategy = 'start' | 'merge' | 'rebase' | 'squash'

interface CommitNode {
  id: string
  sha: string
  x: number
  y: number
  branch: 'main' | 'feature' | 'merge' | 'replayed' | 'squash'
  label?: string
}

interface CommitEdge {
  from: string
  to: string
  dashed?: boolean
}

const STRATEGY_META: Record<
  Strategy,
  {
    title: string
    command: string
    summary: string
    history: string
    hashes: string
    forcePush: string
    bestFor: string
    nodes: CommitNode[]
    edges: CommitEdge[]
    tags: { text: string; x: number; y: number; tone: 'main' | 'feature' }[]
  }
> = {
  start: {
    title: 'Diverged branches (Starting Point)',
    command: 'git log --graph --oneline --all',
    summary:
      'Both main (C) and feature (F1, F2) moved forward after branching from B. Pick an operation to combine them.',
    history: 'Two diverged branches',
    hashes: 'Original SHAs intact',
    forcePush: 'No',
    bestFor: 'Comparing strategies side by side',
    nodes: [
      { id: 'A', sha: 'a1b2', x: 70, y: 120, branch: 'main' },
      { id: 'B', sha: 'c3d4', x: 180, y: 120, branch: 'main' },
      { id: 'C', sha: 'e5f6', x: 320, y: 120, branch: 'main' },
      { id: 'F1', sha: '11aa', x: 270, y: 55, branch: 'feature' },
      { id: 'F2', sha: '22bb', x: 380, y: 55, branch: 'feature' },
    ],
    edges: [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'B', to: 'F1' },
      { from: 'F1', to: 'F2' },
    ],
    tags: [
      { text: 'main', x: 320, y: 162, tone: 'main' },
      { text: 'feature', x: 380, y: 18, tone: 'feature' },
    ],
  },
  merge: {
    title: 'Merge commit (Preserves full history)',
    command: 'git checkout main && git merge feature',
    summary:
      'Git creates a brand-new merge commit M with two parents (C and F2). Every original commit and SHA stays untouched.',
    history: 'Non-linear (shows branch)',
    hashes: 'Unchanged (safe on shared branches)',
    forcePush: 'Never',
    bestFor: 'Integrating PRs & shared branches',
    nodes: [
      { id: 'A', sha: 'a1b2', x: 70, y: 120, branch: 'main' },
      { id: 'B', sha: 'c3d4', x: 170, y: 120, branch: 'main' },
      { id: 'C', sha: 'e5f6', x: 300, y: 120, branch: 'main' },
      { id: 'F1', sha: '11aa', x: 260, y: 55, branch: 'feature' },
      { id: 'F2', sha: '22bb', x: 370, y: 55, branch: 'feature' },
      { id: 'M', sha: '99ff', x: 490, y: 120, branch: 'merge' },
    ],
    edges: [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'B', to: 'F1' },
      { from: 'F1', to: 'F2' },
      { from: 'C', to: 'M' },
      { from: 'F2', to: 'M' },
    ],
    tags: [
      { text: 'main (HEAD)', x: 490, y: 162, tone: 'main' },
      { text: 'feature', x: 370, y: 18, tone: 'feature' },
    ],
  },
  rebase: {
    title: 'Rebase (Linear rewritten history)',
    command: 'git checkout feature && git rebase main',
    summary:
      "Git replays F1 and F2 on top of C as brand-new commits F1' and F2' with new SHAs. Never rebase commits others already pulled!",
    history: 'Clean single straight line',
    hashes: 'Rewritten (new SHAs!)',
    forcePush: 'Yes (--force-with-lease)',
    bestFor: 'Updating your own local feature branch',
    nodes: [
      { id: 'A', sha: 'a1b2', x: 65, y: 120, branch: 'main' },
      { id: 'B', sha: 'c3d4', x: 160, y: 120, branch: 'main' },
      { id: 'C', sha: 'e5f6', x: 265, y: 120, branch: 'main' },
      { id: 'F1', sha: '11aa', x: 225, y: 52, branch: 'feature', label: 'old' },
      { id: 'F2', sha: '22bb', x: 325, y: 52, branch: 'feature', label: 'old' },
      { id: "F1'", sha: '77cc', x: 390, y: 120, branch: 'replayed' },
      { id: "F2'", sha: '88dd', x: 505, y: 120, branch: 'replayed' },
    ],
    edges: [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'B', to: 'F1', dashed: true },
      { from: 'F1', to: 'F2', dashed: true },
      { from: 'C', to: "F1'" },
      { from: "F1'", to: "F2'" },
    ],
    tags: [
      { text: 'main', x: 265, y: 162, tone: 'main' },
      { text: 'feature (rebased)', x: 505, y: 162, tone: 'feature' },
    ],
  },
  squash: {
    title: 'Squash merge (One tidy commit)',
    command: 'git checkout main && git merge --squash feature && git commit',
    summary:
      'Collapses all changes from F1 and F2 into a single commit S on main—hiding messy WIP commits while keeping main linear.',
    history: 'Linear (1 commit per PR)',
    hashes: 'New single commit S on main',
    forcePush: 'No',
    bestFor: 'Cleaning up noisy WIP feature branches',
    nodes: [
      { id: 'A', sha: 'a1b2', x: 70, y: 120, branch: 'main' },
      { id: 'B', sha: 'c3d4', x: 175, y: 120, branch: 'main' },
      { id: 'C', sha: 'e5f6', x: 295, y: 120, branch: 'main' },
      { id: 'F1', sha: '11aa', x: 260, y: 55, branch: 'feature' },
      { id: 'F2', sha: '22bb', x: 370, y: 55, branch: 'feature' },
      { id: 'S', sha: '55ee', x: 475, y: 120, branch: 'squash' },
    ],
    edges: [
      { from: 'A', to: 'B' },
      { from: 'B', to: 'C' },
      { from: 'B', to: 'F1', dashed: true },
      { from: 'F1', to: 'F2', dashed: true },
      { from: 'C', to: 'S' },
    ],
    tags: [
      { text: 'main (HEAD)', x: 475, y: 162, tone: 'main' },
      { text: 'feature (orig)', x: 370, y: 18, tone: 'feature' },
    ],
  },
}

const NODE_COLORS: Record<CommitNode['branch'], string> = {
  main: 'fill-sky-500/15 stroke-sky-600 text-sky-900 dark:fill-sky-400/20 dark:stroke-sky-400 dark:text-sky-200',
  feature:
    'fill-amber-500/15 stroke-amber-600 text-amber-900 dark:fill-amber-400/20 dark:stroke-amber-400 dark:text-amber-200',
  merge:
    'fill-emerald-500/20 stroke-emerald-600 text-emerald-900 dark:fill-emerald-400/25 dark:stroke-emerald-400 dark:text-emerald-200',
  replayed:
    'fill-primary-500/20 stroke-primary-600 text-primary-900 dark:fill-primary-400/25 dark:stroke-primary-400 dark:text-primary-200',
  squash:
    'fill-purple-500/20 stroke-purple-600 text-purple-900 dark:fill-purple-400/25 dark:stroke-purple-400 dark:text-purple-200',
}

export default function GitRebaseMergeVisualizer() {
  const [strategy, setStrategy] = useState<Strategy>('merge')
  const meta = STRATEGY_META[strategy]
  const byId = new Map(meta.nodes.map((n) => [n.id, n]))

  return (
    <section
      aria-label="Interactive Git Rebase vs Merge Visualizer"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-col gap-2.5 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
            Compare Branch History Shapes
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:flex">
          {(
            [
              ['start', 'Start'],
              ['merge', 'Merge'],
              ['rebase', 'Rebase'],
              ['squash', 'Squash'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={strategy === id}
              onClick={() => setStrategy(id)}
              className={`min-h-[40px] touch-manipulation rounded-md border px-3 py-1 text-xs font-semibold transition sm:min-h-0 ${
                strategy === id
                  ? 'border-primary-500 bg-primary-500/10 text-primary-600 dark:border-primary-400 dark:bg-primary-400/15 dark:text-primary-300'
                  : 'border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-6">
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-950/70 sm:p-4">
          <svg
            viewBox="0 0 580 185"
            className="h-auto w-full min-w-[340px]"
            role="img"
            aria-label={meta.title}
          >
            {meta.edges.map((edge) => {
              const from = byId.get(edge.from)
              const to = byId.get(edge.to)
              if (!from || !to) return null
              return (
                <line
                  key={`${edge.from}-${edge.to}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  strokeWidth={2.5}
                  strokeDasharray={edge.dashed ? '5 4' : undefined}
                  className={
                    edge.dashed
                      ? 'stroke-gray-300 dark:stroke-gray-700'
                      : 'stroke-gray-400 dark:stroke-gray-500'
                  }
                />
              )
            })}

            {meta.nodes.map((node) => (
              <g
                key={node.id}
                className={node.label === 'old' ? 'opacity-45' : undefined}
                transform={`translate(${node.x}, ${node.y})`}
              >
                <circle r={20} strokeWidth={2.5} className={NODE_COLORS[node.branch]} />
                <text
                  textAnchor="middle"
                  dy="4"
                  className="fill-gray-900 font-mono text-xs font-bold dark:fill-gray-100"
                >
                  {node.id}
                </text>
                <text
                  textAnchor="middle"
                  y={node.y < 90 ? -26 : 33}
                  className="fill-gray-500 font-mono text-[10px] dark:fill-gray-400"
                >
                  {node.label === 'old' ? 'abandoned' : node.sha}
                </text>
              </g>
            ))}

            {meta.tags.map((tag) => (
              <text
                key={tag.text}
                x={tag.x}
                y={tag.y}
                textAnchor="middle"
                className={`font-mono text-[11px] font-bold ${
                  tag.tone === 'main'
                    ? 'fill-sky-700 dark:fill-sky-300'
                    : 'fill-amber-700 dark:fill-amber-300'
                }`}
              >
                {tag.text}
              </text>
            ))}
          </svg>
        </div>

        <div className="space-y-2 rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 dark:border-gray-800 dark:bg-gray-950">
          <div className="break-words font-mono text-xs font-semibold text-primary-700 dark:text-primary-300">
            $ {meta.command}
          </div>
          <p className="text-xs leading-relaxed text-gray-700 dark:text-gray-300">{meta.summary}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: 'History shape', value: meta.history },
            { label: 'Commit SHAs', value: meta.hashes },
            { label: 'Force push?', value: meta.forcePush },
            { label: 'Best for', value: meta.bestFor },
          ].map((row) => (
            <div
              key={row.label}
              className="min-w-0 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-950/70"
            >
              <div className="text-[10px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                {row.label}
              </div>
              <div className="mt-1 text-xs font-semibold text-gray-900 dark:text-gray-100">
                {row.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
