import type { Metadata } from 'next'
import Image from 'next/image'
import { Download } from 'lucide-react'
import { education, experience, metrics, now, profile, skills } from '@/lib/site'
import { PageHeader } from '@/components/page-header'
import { CountUp } from '@/components/motion'

export const metadata: Metadata = { title: 'About & Experience', description: profile.summary }

export default function AboutPage() {
  return (
    <>
      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <PageHeader eyebrow="About" title="Engineer by trade. Photographer on weekends.">
            <p>{profile.summary}</p>
          </PageHeader>
          <a
            href={profile.resume}
            target="_blank"
            className="-mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-bg hover:bg-accent-strong"
          >
            <Download className="size-4" /> Download resume
          </a>
        </div>
        <div className="tile relative hidden aspect-[4/5] lg:block">
          <Image
            src="/photos/lifestyle-03.jpg"
            alt="Overlooking a forested valley"
            fill
            sizes="320px"
            className="object-cover"
          />
        </div>
      </div>

      <section className="mt-20">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Impact</h2>
        <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {metrics.map((m) => (
            <div key={m.label} className="tile p-5">
              <dd className="text-3xl font-semibold text-ink">
                <CountUp to={m.value} suffix={m.suffix} />
              </dd>
              <dt className="mt-1 text-sm text-muted">{m.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-20">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Experience</h2>
        <ol className="mt-8 space-y-10 border-l border-line pl-6">
          {experience.map((r, i) => (
            <li key={r.title} className="relative">
              <span
                className={`absolute top-2 -left-[29px] size-2.5 rounded-full ring-4 ring-bg ${i === 0 ? 'bg-accent' : 'bg-dim'}`}
              />
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 className="text-lg font-medium text-ink">{r.title}</h3>
                <span className="font-mono text-xs text-dim">{r.period}</span>
              </div>
              <p className="text-sm text-dim">
                {r.company} · {r.location}
              </p>
              <ul className="mt-3 space-y-2 text-muted">
                {r.bullets.map((b) => (
                  <li key={b} className="flex gap-3">
                    <span className="mt-2.5 size-1 shrink-0 rounded-full bg-dim" />
                    {b}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-20">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">Skills</h2>
        <dl className="mt-6 divide-y divide-line border-y border-line">
          {Object.entries(skills).map(([k, v]) => (
            <div key={k} className="grid gap-2 py-4 sm:grid-cols-[140px_1fr]">
              <dt className="font-mono text-sm text-dim">{k}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {v.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-line bg-surface px-2 py-1 text-xs text-muted"
                  >
                    {s}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-20 grid gap-3 md:grid-cols-2">
        <section className="tile p-6">
          <span className="eyebrow">Education & certifications</span>
          <ul className="mt-4 space-y-4">
            {education.map((e) => (
              <li key={e.school}>
                <h3 className="font-medium text-ink">{e.school}</h3>
                <p className="text-sm text-muted">
                  {e.detail} · <span className="text-dim">{e.date}</span>
                </p>
              </li>
            ))}
          </ul>
        </section>
        <section className="tile p-6">
          <span className="eyebrow">Now · updated {now.updated}</span>
          <ul className="mt-4 space-y-2 text-muted">
            {now.items.map((n) => (
              <li key={n} className="flex gap-3">
                <span className="text-accent">→</span>
                {n}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
