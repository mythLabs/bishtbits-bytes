import { ReactNode } from 'react'

export type CalloutType = 'note' | 'tip' | 'warning' | 'important'

interface CalloutProps {
  type?: CalloutType
  title?: string
  children: ReactNode
}

const CALLOUT_STYLES: Record<
  CalloutType,
  { container: string; label: string; defaultTitle: string }
> = {
  note: {
    container:
      'border-primary-500/40 bg-primary-500/5 text-gray-800 dark:border-primary-400/40 dark:bg-primary-400/10 dark:text-gray-200',
    label: 'text-primary-600 dark:text-primary-400',
    defaultTitle: 'Note',
  },
  tip: {
    container:
      'border-emerald-500/40 bg-emerald-500/5 text-gray-800 dark:border-emerald-400/40 dark:bg-emerald-400/10 dark:text-gray-200',
    label: 'text-emerald-700 dark:text-emerald-400',
    defaultTitle: 'Tip',
  },
  warning: {
    container:
      'border-amber-500/40 bg-amber-500/5 text-gray-800 dark:border-amber-400/40 dark:bg-amber-400/10 dark:text-gray-200',
    label: 'text-amber-700 dark:text-amber-400',
    defaultTitle: 'Warning',
  },
  important: {
    container:
      'border-rose-500/40 bg-rose-500/5 text-gray-800 dark:border-rose-400/40 dark:bg-rose-400/10 dark:text-gray-200',
    label: 'text-rose-700 dark:text-rose-400',
    defaultTitle: 'Important',
  },
}

export default function Callout({ type = 'note', title, children }: CalloutProps) {
  const styles = CALLOUT_STYLES[type]

  return (
    <aside
      className={`my-6 rounded-lg border-l-4 px-4 py-3 text-sm leading-relaxed ${styles.container}`}
    >
      <div className={`mb-1 text-xs font-bold uppercase tracking-wide ${styles.label}`}>
        {title || styles.defaultTitle}
      </div>
      <div className="[&>p:first-child]:mt-0 [&>p:last-child]:mb-0">{children}</div>
    </aside>
  )
}
