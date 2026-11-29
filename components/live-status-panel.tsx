'use client'

import { Activity } from 'lucide-react'
import { StatusBadge, useHomelabStatus } from './homelab-tile'

const DOT = { up: 'bg-accent', down: 'bg-red-400', planned: 'bg-dim/60' } as const

export function LiveStatusPanel() {
  const status = useHomelabStatus()
  return (
    <div className="tile p-6 lg:col-span-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="size-4 text-accent" />
          <span className="eyebrow">Live status</span>
        </div>
        <StatusBadge status={status} />
      </div>
      {status?.mode === 'planned' && (
        <p className="mt-4 text-sm text-muted">
          The NAS is on its way. Once it&apos;s online, this panel shows real service health,
          uptime, and storage.
        </p>
      )}
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {(status?.services ?? []).map((s) => (
          <li
            key={s.name}
            className="flex items-center justify-between rounded-lg border border-line bg-surface-2 px-3 py-2"
          >
            <span className="flex items-center gap-2 text-sm text-ink">
              <span className={`size-2 rounded-full ${DOT[s.status]}`} />
              {s.name}
            </span>
            <span className="font-mono text-[11px] text-dim">{s.status}</span>
          </li>
        ))}
      </ul>
      {status &&
        (status.uptimeDays != null || status.storage || status.workflowRuns24h != null) && (
          <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
            {status.uptimeDays != null && <Stat label="uptime" value={`${status.uptimeDays}d`} />}
            {status.storage && (
              <Stat
                label="storage"
                value={`${status.storage.usedTB}/${status.storage.totalTB} TB`}
              />
            )}
            {status.workflowRuns24h != null && (
              <Stat label="n8n runs 24h" value={String(status.workflowRuns24h)} />
            )}
          </dl>
        )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line p-3">
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-1 font-mono text-ink">{value}</dd>
    </div>
  )
}
