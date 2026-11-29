import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { projects } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return projects.filter((p) => p.slug !== 'homelab').map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = projects.find((x) => x.slug === slug)
  return p ? { title: p.title, description: p.summary } : {}
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params
  if (slug === 'homelab') redirect('/homelab')
  const p = projects.find((x) => x.slug === slug)
  if (!p) notFound()

  return (
    <article className="mx-auto max-w-3xl">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1 text-sm text-dim hover:text-ink"
      >
        <ArrowLeft className="size-3.5" /> Projects
      </Link>
      <header className="mt-6">
        <span className="eyebrow">{p.kicker}</span>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          {p.title}
        </h1>
        <p className="mt-4 text-lg text-muted">{p.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {p.href && (
            <a
              href={p.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-bg hover:bg-accent-strong"
            >
              {p.href.includes('github.com') ? 'View source' : 'Visit site'}{' '}
              <ArrowUpRight className="size-4" />
            </a>
          )}
          {p.stack.map((s) => (
            <span
              key={s}
              className="rounded-md border border-line px-2 py-1 font-mono text-[11px] text-dim"
            >
              {s}
            </span>
          ))}
        </div>
      </header>

      {p.image && (
        <div className="tile relative mt-10 aspect-[16/9]">
          <Image
            src={p.image}
            alt=""
            fill
            sizes="(min-width: 768px) 768px, 100vw"
            className="object-cover"
            priority
          />
        </div>
      )}

      <div className="mt-12 grid gap-10">
        <Section n="01" title="The problem">
          <p>{p.problem}</p>
        </Section>
        <Section n="02" title="What I built">
          <ul className="space-y-3">
            {p.built.map((b) => (
              <li key={b} className="flex gap-3">
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section n="03" title="Outcome">
          <p>{p.outcome}</p>
        </Section>
      </div>
    </article>
  )
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 sm:grid-cols-[140px_1fr]">
      <h2 className="font-mono text-sm text-dim">
        <span className="text-accent">{n}</span> {title}
      </h2>
      <div className="leading-relaxed text-muted">{children}</div>
    </section>
  )
}
