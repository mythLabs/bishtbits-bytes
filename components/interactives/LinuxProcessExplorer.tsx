'use client'

import { useState } from 'react'

type ProcState = 'R' | 'S' | 'D' | 'T' | 'Z' | 'DEAD'

const STATE_INFO: Record<ProcState, { name: string; desc: string; tone: string }> = {
  R: {
    name: 'Running (R)',
    desc: 'Actively executing on a CPU core (or queued in the run queue ready to execute).',
    tone: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-400/15 dark:text-emerald-200',
  },
  S: {
    name: 'Sleeping (S)',
    desc: 'Interruptible sleep—waiting for network/I/O, wakes up on data or signals.',
    tone: 'border-sky-500/40 bg-sky-500/10 text-sky-800 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-200',
  },
  D: {
    name: 'Uninterruptible Sleep (D)',
    desc: 'Deep inside a kernel disk/NFS call. Even SIGKILL (9) waits until hardware I/O returns!',
    tone: 'border-amber-500/40 bg-amber-500/10 text-amber-900 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200',
  },
  T: {
    name: 'Stopped (T)',
    desc: 'Frozen by SIGSTOP (19) or a debugger. Memory stays intact until SIGCONT (18).',
    tone: 'border-purple-500/40 bg-purple-500/10 text-purple-900 dark:border-purple-400/40 dark:bg-purple-400/15 dark:text-purple-200',
  },
  Z: {
    name: 'Zombie (Z / defunct)',
    desc: 'Already exited! Only its PID entry remains until the parent calls wait()—SIGKILL does nothing.',
    tone: 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:border-rose-400/40 dark:bg-rose-400/15 dark:text-rose-200',
  },
  DEAD: {
    name: 'Terminated & Reaped',
    desc: 'Process exited cleanly, memory freed, and PID returned to the kernel.',
    tone: 'border-gray-300 bg-gray-100 text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200',
  },
}

interface LogLine {
  id: number
  cmd: string
  result: string
}

export default function LinuxProcessExplorer() {
  const [state, setState] = useState<ProcState>('R')
  const [seq, setSeq] = useState(0)
  const [logs, setLogs] = useState<LogLine[]>([])

  const applyAction = (cmd: string, nextState: ProcState, result: string) => {
    const id = seq + 1
    setSeq(id)
    setState(nextState)
    setLogs((prev) => [{ id, cmd, result }, ...prev].slice(0, 6))
  }

  const sendSignal = (
    action: 'io' | 'disk' | 'stop' | 'cont' | 'term' | 'kill' | 'exit-no-wait' | 'reap' | 'reset'
  ) => {
    if (action === 'reset') {
      setState('R')
      setLogs([])
      setSeq(0)
      return
    }
    if (state === 'DEAD') {
      applyAction(
        'kill / signal',
        'DEAD',
        'No such process (PID 4218 already exited). Hit Reset to spawn a new one.'
      )
      return
    }

    if (action === 'io') {
      if (state === 'R')
        applyAction(
          'await socket.read()',
          'S',
          'Process yielded CPU and entered interruptible sleep (S).'
        )
      else
        applyAction(
          'await socket.read()',
          state,
          `Ignored—cannot wait for I/O while in state ${state}.`
        )
    } else if (action === 'disk') {
      if (state === 'R' || state === 'S')
        applyAction(
          'NFS/disk syscall',
          'D',
          'Entered uninterruptible sleep (D). Signals are queued until I/O finishes.'
        )
      else applyAction('NFS/disk syscall', state, `Already in state ${state}.`)
    } else if (action === 'stop') {
      if (state === 'R' || state === 'S')
        applyAction(
          'kill -STOP 4218',
          'T',
          'Kernel froze PID 4218 immediately (T). Cannot be caught or ignored.'
        )
      else if (state === 'D')
        applyAction('kill -STOP 4218', 'D', 'Signal queued—process is stuck in kernel I/O (D).')
      else applyAction('kill -STOP 4218', state, `No effect while in state ${state}.`)
    } else if (action === 'cont') {
      if (state === 'T')
        applyAction('kill -CONT 4218', 'R', 'Resumed! PID 4218 moved back to Running (R).')
      else if (state === 'D')
        applyAction('I/O returned', 'R', 'Disk call completed—process woke up and resumed (R).')
      else applyAction('kill -CONT 4218', state, `No effect—process is in state ${state}.`)
    } else if (action === 'term') {
      if (state === 'D')
        applyAction(
          'kill -TERM 4218',
          'D',
          'Queued! Process will handle SIGTERM only after disk I/O returns.'
        )
      else if (state === 'Z')
        applyAction(
          'kill -TERM 4218',
          'Z',
          'Ignored! A zombie is already dead—only parent wait() reaps it.'
        )
      else if (state === 'T')
        applyAction('kill -TERM 4218', 'T', 'Queued! SIGTERM runs once PID 4218 receives SIGCONT.')
      else
        applyAction(
          'kill -TERM 4218',
          'DEAD',
          'Graceful shutdown complete (closed DB connections, flushed logs).'
        )
    } else if (action === 'kill') {
      if (state === 'D')
        applyAction(
          'kill -9 4218',
          'D',
          'Even SIGKILL (9) cannot interrupt state D! Kernel must wait for I/O.'
        )
      else if (state === 'Z')
        applyAction(
          'kill -9 4218',
          'Z',
          'No effect! PID 4218 is already dead—use Parent wait() to reap it.'
        )
      else
        applyAction(
          'kill -9 4218',
          'DEAD',
          'Force-killed instantly by kernel (no graceful cleanup ran).'
        )
    } else if (action === 'exit-no-wait') {
      if (state === 'Z') applyAction('child exit()', 'Z', 'Already a zombie (Z).')
      else
        applyAction(
          'child exit() (parent busy)',
          'Z',
          'Process died, but parent never called wait() → became Zombie (Z)!'
        )
    } else if (action === 'reap') {
      if (state === 'Z')
        applyAction(
          'parent waitpid(4218)',
          'DEAD',
          'Exit status read and PID 4218 cleanly removed from the process table.'
        )
      else applyAction('parent waitpid(4218)', state, 'Nothing to reap—PID 4218 is not a zombie.')
    }
  }

  const info = STATE_INFO[state]

  return (
    <section
      aria-label="Interactive Linux Process States and Signals Explorer"
      className="overflow-hidden rounded-xl border border-gray-200 bg-[#fcfbf8] shadow-sm dark:border-gray-800 dark:bg-gray-900/70"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-gray-50/80 px-4 py-3 dark:border-gray-800 dark:bg-gray-900/90">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-primary-500 dark:bg-primary-400"
          />
          <span className="font-mono text-xs font-semibold text-gray-800 dark:text-gray-200">
            PID 4218 · node server.js
          </span>
        </div>
        <button
          type="button"
          onClick={() => sendSignal('reset')}
          className="min-h-[38px] touch-manipulation rounded-md border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 transition hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:text-white sm:min-h-0"
        >
          Reset process
        </button>
      </div>

      <div className="space-y-4 p-4 sm:p-6">
        {/* Current State Banner */}
        <div role="status" aria-live="polite" className={`rounded-xl border p-4 ${info.tone}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-display text-lg font-extrabold">{info.name}</span>
            <span className="border-current/25 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold">
              ps stat: {state === 'DEAD' ? '—' : state}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed opacity-90">{info.desc}</p>
        </div>

        {/* Signal & Event Buttons */}
        <div className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
            Send a signal or trigger a kernel event
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { id: 'io', label: 'Wait on I/O', sub: '→ S (Sleeping)' },
              { id: 'disk', label: 'Hung NFS/Disk', sub: '→ D (Stuck)' },
              { id: 'stop', label: 'SIGSTOP (19)', sub: 'Freeze → T' },
              { id: 'cont', label: 'SIGCONT / I/O OK', sub: 'Resume → R' },
              { id: 'term', label: 'SIGTERM (15)', sub: 'Graceful stop' },
              { id: 'kill', label: 'SIGKILL (9)', sub: 'Force kill' },
              { id: 'exit-no-wait', label: 'Exit w/o wait()', sub: '→ Z (Zombie)' },
              { id: 'reap', label: 'Parent wait()', sub: 'Reap Zombie' },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() =>
                  sendSignal(
                    btn.id as
                      'io' | 'disk' | 'stop' | 'cont' | 'term' | 'kill' | 'exit-no-wait' | 'reap'
                  )
                }
                className="min-h-[52px] touch-manipulation rounded-lg border border-gray-200 bg-white px-3 py-2 text-left transition hover:border-primary-500/50 active:scale-[0.99] dark:border-gray-700 dark:bg-gray-950/70 dark:hover:border-primary-400/50"
              >
                <div className="font-mono text-xs font-bold text-gray-900 dark:text-gray-100">
                  {btn.label}
                </div>
                <div className="mt-0.5 text-[11px] text-gray-600 dark:text-gray-400">{btn.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Event Log */}
        <div aria-live="polite" className="space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-600 dark:text-gray-400">
            Signal Trace
          </div>
          {logs.length === 0 ? (
            <p className="rounded-lg border border-dashed border-gray-200 px-4 py-4 text-center text-xs text-gray-600 dark:border-gray-800 dark:text-gray-400">
              Try clicking <strong>Hung NFS/Disk</strong> then <strong>SIGKILL (9)</strong>—or{' '}
              <strong>Exit w/o wait()</strong> then <strong>Parent wait()</strong>!
            </p>
          ) : (
            <div className="space-y-1.5">
              {logs.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col gap-0.5 rounded-md border border-gray-200 bg-white px-3 py-2 text-xs dark:border-gray-800 dark:bg-gray-950/60 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                >
                  <span className="shrink-0 font-mono font-semibold text-gray-900 dark:text-gray-100">
                    $ {entry.cmd}
                  </span>
                  <span className="text-[11px] text-gray-600 dark:text-gray-400">
                    {entry.result}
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
