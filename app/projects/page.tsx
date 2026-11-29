import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '@/lib/site'
import { PageHeader } from '@/components/page-header'
import { Reveal } from '@/components/motion'

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Things I have built and am building.',
}

const STATUS = {
  Live: 'text-accent border-accent/30',
  'In progress': 'text-amber-300 border-amber-300/30',
  Planned: 'text-dim border-line',
}

export default function ProjectsPage() {
  return (
    <>
      <PageHeader eyebrow="Projects" title="Things I've built">
        Side projects that run real workloads. Each one has a short case study: the problem, what I
        built, and how it turned out.
      </PageHeader>
      <div className="grid gap-3 md:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 2) * 0.05}>
            <Link
              href={p.slug === 'homelab' ? '/homelab' : `/projects/${p.slug}`}
              className="tile tile-hover group flex h-full flex-col"
            >
              {p.image && (
                <div className="relative h-48 overflow-hidden border-b border-line">
                  <Image
                    src={p.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover opacity-80 transition duration-700 group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow">{p.kicker}</span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[11px] ${STATUS[p.status]}`}
                  >
                    {p.status}
                  </span>
                </div>
                <h2 className="mt-3 flex items-center gap-2 text-xl font-medium text-ink group-hover:text-accent">
                  {p.title}
                  <ArrowUpRight className="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                </h2>
                <p className="mt-2 text-sm text-muted">{p.summary}</p>
                <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                  {p.stack.map((s) => (
                    <span
                      key={s}
                      className="rounded bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-dim"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </>
  )
}
