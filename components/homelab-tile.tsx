'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowUpRight, ServerCog } from 'lucide-react'
import { hardware, type HomelabStatus } from '@/lib/homelab'

const DOT = { up: 'bg-accent', down: 'bg-red-400', planned: 'bg-dim/60' } as const

export function useHomelabStatus() {
  const [status, setStatus] = useState<HomelabStatus | null>(null)
  useEffect(() => {
    let alive = true
    const load = () =>
      fetch('/api/homelab')
        .then((r) => r.json())
        .then((s) => alive && setStatus(s))
        .catch(() => {})
    load()
    const id = setInterval(load, 60_000)
    return () => {
      alive = false
      clearInterval(id)
    }
  }, [])
  return status
}

export function StatusBadge({ status }: { status: HomelabStatus | null }) {
  if (!status) return <span className="eyebrow">checking…</span>
  const live = status.mode === 'live'
  const allUp = live && status.services.every((s) => s.status === 'up')
  const label = !live ? 'Provisioning' : allUp ? 'Online' : 'Degraded'
  const color = !live
    ? 'text-amber-300 border-amber-300/30'
    : allUp
      ? 'text-accent border-accent/30'
      : 'text-red-300 border-red-300/30'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] ${color}`}
    >
      <span className="relative flex size-1.5">
        {allUp && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-70" />
        )}
        <span className="relative inline-flex size-1.5 rounded-full bg-current" />
      </span>
      {label}
    </span>
  )
}

export function HomelabTile() {
  const status = useHomelabStatus()
  return (
    <Link href="/homelab" className="group flex h-full flex-col p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <ServerCog className="size-4 text-accent" />
          <span className="eyebrow">Homelab</span>
        </div>
        <StatusBadge status={status} />
      </div>
      <h3 className="mt-4 text-lg font-medium text-ink">{hardware.name}</h3>
      <p className="mt-1 text-sm text-muted">
        Self-hosting n8n and a media server. Goodbye, subscriptions.
      </p>
      <ul className="mt-auto grid grid-cols-2 gap-x-4 gap-y-1.5 pt-5 font-mono text-xs text-muted">
        {(status?.services ?? []).slice(0, 6).map((s) => (
          <li key={s.name} className="flex items-center gap-2">
            <span className={`size-1.5 rounded-full ${DOT[s.status]}`} />
            {s.name}
          </li>
        ))}
      </ul>
      <ArrowUpRight className="absolute top-6 right-6 size-4 text-dim opacity-0 transition-opacity group-hover:opacity-100" />
    </Link>
  )
}
