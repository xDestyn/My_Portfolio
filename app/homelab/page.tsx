import type { Metadata } from 'next'
import Link from 'next/link'
import { HardDrive } from 'lucide-react'
import { hardware, phases, plannedServices } from '@/lib/homelab'
import { getNotes } from '@/lib/notes'
import { PageHeader } from '@/components/page-header'
import { LiveStatusPanel } from '@/components/live-status-panel'

export const metadata: Metadata = {
  title: 'Homelab',
  description:
    'Building a home server on a UGREEN NAS: self-hosted n8n, a media server, and a live status feed.',
}

export default function HomelabPage() {
  const logs = getNotes().filter((n) => n.tags.includes('homelab'))
  return (
    <>
      <PageHeader eyebrow="Homelab · build log" title="Running my own infrastructure">
        I ordered a {hardware.name} to replace subscriptions with self-hosted services: n8n for
        automation, a media server for the house, and real backups for my photography. This page
        tracks the build, and the status panel reads live from the NAS once it&apos;s online.
      </PageHeader>

      <div className="grid gap-3 lg:grid-cols-3">
        <LiveStatusPanel />

        <div className="tile p-6">
          <div className="flex items-center gap-2">
            <HardDrive className="size-4 text-accent" />
            <span className="eyebrow">Hardware</span>
          </div>
          <h2 className="mt-4 font-medium text-ink">{hardware.name}</h2>
          <ul className="mt-3 space-y-1.5 font-mono text-xs text-muted">
            {hardware.specs.map((s) => (
              <li key={s}>· {s}</li>
            ))}
            <li>· Drives: {hardware.drives}</li>
          </ul>
        </div>
      </div>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Services</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {plannedServices.map((s) => (
            <div key={s.name} className="tile p-5">
              <h3 className="font-mono text-sm text-accent">{s.name}</h3>
              <p className="mt-2 text-sm text-muted">{s.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Roadmap</h2>
        <ol className="mt-6 grid gap-3 md:grid-cols-5">
          {phases.map((p, i) => (
            <li
              key={p.title}
              className={`tile p-5 ${p.state === 'active' ? 'border-accent/40' : ''}`}
            >
              <span
                className={`font-mono text-xs ${p.state === 'active' ? 'text-accent' : 'text-dim'}`}
              >
                {String(i + 1).padStart(2, '0')} {p.state === 'active' ? '· now' : ''}
              </span>
              <h3 className="mt-2 font-medium text-ink">{p.title}</h3>
              <p className="mt-1 text-sm text-muted">{p.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          How the live status works
        </h2>
        <div className="tile mt-6 p-6 font-mono text-xs leading-relaxed text-muted sm:text-sm">
          <pre className="overflow-x-auto">{`NAS  ──►  Uptime Kuma checks  ──►  n8n workflow builds JSON (whitelisted fields only)
                                         │
                                         ▼
                               Cloudflare Tunnel (no open ports)
                                         │
                                         ▼
           omarflores.dev/api/homelab  ──►  sanitize + cache 60s  ──►  this page`}</pre>
        </div>
        <p className="mt-3 text-sm text-dim">
          The site never talks to the NAS directly from your browser, and nothing but service names
          and up/down states leaves the house.
        </p>
      </section>

      {logs.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Build log</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {logs.map((n) => (
              <li key={n.slug}>
                <Link href={`/notes/${n.slug}`} className="group block py-4">
                  <span className="text-ink group-hover:text-accent">{n.title}</span>
                  <span className="mt-1 block text-sm text-muted">{n.excerpt}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
