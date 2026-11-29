import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Bot, Download, MapPin } from 'lucide-react'
import { experience, metrics, photos, profile, projects, skills } from '@/lib/site'
import { formatDate, getNotes } from '@/lib/notes'
import { CountUp, Reveal, Spotlight } from '@/components/motion'
import { CopyEmail } from '@/components/copy-email'
import { HomelabTile } from '@/components/homelab-tile'
import { MiniTerminal } from '@/components/mini-terminal'
import { GitHubIcon, LinkedInIcon } from '@/components/icons'

const btn =
  'inline-flex items-center gap-2 rounded-lg border border-line px-3.5 py-2 text-sm text-muted transition-colors hover:border-line-strong hover:text-ink'

export default function HomePage() {
  const notes = getNotes().slice(0, 3)
  const glow = projects.find((p) => p.slug === 'glow-by-omar')!
  const stack = Object.values(skills).flat()

  return (
    <>
      <section
        aria-label="Overview"
        className="grid auto-rows-[minmax(150px,auto)] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {/* Intro */}
        <Reveal className="sm:col-span-2 lg:row-span-2">
          <Spotlight className="tile flex h-full flex-col p-7 sm:p-8">
            <div className="flex items-center gap-2 text-xs text-dim">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-accent" />
              </span>
              {profile.title} @ {profile.company}
              <span className="mx-1">·</span>
              <MapPin className="size-3" /> {profile.location}
            </div>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
              {profile.name}
            </h1>
            <p className="mt-3 max-w-md text-lg text-muted">
              I build <span className="text-ink">cloud-native systems on AWS</span>, make CI/CD
              fast, and ship full-stack products <span className="text-ink">AI-first</span> with
              Claude Code and Cursor.
            </p>
            <div className="mt-auto flex flex-wrap gap-2 pt-8">
              <a
                href={profile.resume}
                target="_blank"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-bg transition-colors hover:bg-accent-strong"
              >
                <Download className="size-4" /> Resume
              </a>
              <CopyEmail className={btn} />
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className={btn}>
                <LinkedInIcon className="size-4" /> LinkedIn
              </a>
              <a href={profile.links.github} target="_blank" rel="noreferrer" className={btn}>
                <GitHubIcon className="size-4" /> GitHub
              </a>
            </div>
          </Spotlight>
        </Reveal>

        {/* Metrics */}
        {metrics.slice(0, 4).map((m, i) => (
          <Reveal key={m.label} delay={0.05 * (i + 1)}>
            <Spotlight className="tile flex h-full flex-col justify-between p-6">
              <span className="eyebrow">Impact</span>
              <div>
                <div className="text-4xl font-semibold tracking-tight text-ink">
                  <CountUp to={m.value} suffix={m.suffix} />
                </div>
                <p className="mt-1 text-sm text-muted">{m.label}</p>
              </div>
            </Spotlight>
          </Reveal>
        ))}

        {/* Glow */}
        <Reveal className="sm:col-span-2 lg:row-span-2">
          <Link href={`/projects/${glow.slug}`} className="tile group block h-full min-h-[320px]">
            <Image
              src={glow.image!}
              alt="Engagement photo by Glow by Omar"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover opacity-70 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-85"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7">
              <span className="eyebrow text-white/70">Featured project · {glow.status}</span>
              <h2 className="mt-2 text-2xl font-semibold text-white">{glow.title}</h2>
              <p className="mt-2 max-w-md text-sm text-white/75">{glow.summary}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {glow.stack.slice(0, 4).map((s) => (
                  <span
                    key={s}
                    className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[11px] text-white/80 backdrop-blur"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <ArrowUpRight className="absolute top-6 right-6 size-5 text-white/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>

        {/* Homelab */}
        <Reveal className="sm:col-span-2" delay={0.05}>
          <Spotlight className="tile tile-hover h-full">
            <HomelabTile />
          </Spotlight>
        </Reveal>

        {/* Mini terminal */}
        <Reveal className="sm:col-span-2" delay={0.1}>
          <Spotlight className="tile tile-hover h-full">
            <MiniTerminal />
          </Spotlight>
        </Reveal>

        {/* AI workflows */}
        <Reveal className="sm:col-span-2">
          <Spotlight className="tile h-full p-6">
            <div className="flex items-center gap-2">
              <Bot className="size-4 text-accent" />
              <span className="eyebrow">How I work · AI-first</span>
            </div>
            <p className="mt-4 text-ink">
              Agents write the code. I own the design, the specs, and the review.
            </p>
            <p className="mt-1 text-sm text-muted">
              Nearly 2× delivery throughput, with no drop in quality.
            </p>
            <ol className="mt-5 space-y-2 font-mono text-xs">
              {[
                ['spec', 'Jira story from team templates'],
                ['build', 'Claude Code / Cursor agents implement + test'],
                ['review', 'I review, refine, and own production'],
              ].map(([k, v], i) => (
                <li key={k} className="flex items-center gap-3 text-muted">
                  <span className="flex size-5 items-center justify-center rounded border border-line text-[10px] text-dim">
                    {i + 1}
                  </span>
                  <span className="w-12 text-accent">{k}</span>
                  {v}
                </li>
              ))}
            </ol>
            <Link
              href="/projects/claude-code-skills"
              className="mt-5 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
            >
              My skills library <ArrowRight className="size-3.5" />
            </Link>
          </Spotlight>
        </Reveal>

        {/* Experience */}
        <Reveal className="sm:col-span-2" delay={0.05}>
          <Spotlight className="tile h-full p-6">
            <span className="eyebrow">Experience</span>
            <ol className="mt-4 space-y-4 border-l border-line pl-5">
              {experience.map((r, i) => (
                <li key={r.title} className="relative">
                  <span
                    className={`absolute top-1.5 -left-[25px] size-2 rounded-full ring-4 ring-surface ${
                      i === 0 ? 'bg-accent' : 'bg-dim'
                    }`}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <h3 className="text-sm font-medium text-ink">{r.title}</h3>
                    <span className="font-mono text-[11px] text-dim">{r.period}</span>
                  </div>
                  <p className="text-xs text-dim">{r.company}</p>
                </li>
              ))}
            </ol>
            <Link
              href="/about"
              className="mt-5 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"
            >
              Full experience <ArrowRight className="size-3.5" />
            </Link>
          </Spotlight>
        </Reveal>

        {/* Stack marquee */}
        <Reveal className="sm:col-span-2 lg:col-span-4">
          <div className="tile flex h-full items-center py-6" aria-label="Tech stack">
            <div className="flex w-max animate-marquee gap-2 pr-2 hover:[animation-play-state:paused]">
              {[...stack, ...stack].map((s, i) => (
                <span
                  key={i}
                  aria-hidden={i >= stack.length}
                  className="rounded-md border border-line bg-surface-2 px-3 py-1.5 font-mono text-xs whitespace-nowrap text-muted"
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-surface" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-surface" />
          </div>
        </Reveal>
      </section>

      {/* More projects */}
      <section className="mt-24">
        <SectionHeader title="Selected work" href="/projects" link="All projects" />
        <div className="grid gap-3 md:grid-cols-3">
          {projects
            .filter((p) => ['ai-email-triage', 'claude-code-skills', 'this-site'].includes(p.slug))
            .map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.05}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="tile tile-hover group flex h-full flex-col p-6"
                >
                  <span className="eyebrow">{p.kicker}</span>
                  <h3 className="mt-3 font-medium text-ink group-hover:text-accent">{p.title}</h3>
                  <p className="mt-2 text-sm text-muted">{p.summary}</p>
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
                    {p.stack.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="rounded bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-dim"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </Link>
              </Reveal>
            ))}
        </div>
      </section>

      {/* Photography */}
      <section className="mt-24">
        <SectionHeader
          title="Through the lens"
          href={profile.links.glow}
          link="glowbyomar.com"
          external
        />
        <p className="-mt-4 mb-6 max-w-xl text-sm text-muted">
          When I&apos;m not shipping software, I&apos;m shooting portraits, engagements, and
          lifestyle sessions. I built the software that runs the business, too.
        </p>
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
          {photos.map((p) => (
            <a
              key={p.src}
              href={profile.links.glow}
              target="_blank"
              rel="noreferrer"
              className="group relative h-72 shrink-0 snap-start overflow-hidden rounded-2xl border border-line sm:h-80"
              style={{ aspectRatio: `${p.w} / ${p.h}` }}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                sizes="(min-width: 640px) 480px, 80vw"
                className="object-cover transition duration-700 group-hover:scale-[1.04]"
              />
            </a>
          ))}
        </div>
      </section>

      {/* Notes */}
      {notes.length > 0 && (
        <section className="mt-24">
          <SectionHeader title="Field Notes" href="/notes" link="All notes" />
          <ul className="divide-y divide-line border-y border-line">
            {notes.map((n) => (
              <li key={n.slug}>
                <Link
                  href={`/notes/${n.slug}`}
                  className="group flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <span className="w-28 shrink-0 font-mono text-xs text-dim">
                    {formatDate(n.date)}
                  </span>
                  <span className="flex-1">
                    <span className="text-ink group-hover:text-accent">{n.title}</span>
                    <span className="mt-1 block text-sm text-muted">{n.excerpt}</span>
                  </span>
                  <span className="eyebrow">{n.category}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* CTA */}
      <section className="mt-24">
        <Spotlight className="tile p-10 text-center sm:p-14">
          <h2 className="text-3xl font-semibold tracking-tight text-ink">
            Let&apos;s build something.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted">
            Always happy to talk about platform engineering, AI-first workflows, or interesting
            problems.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-bg hover:bg-accent-strong"
            >
              Email me <ArrowUpRight className="size-4" />
            </a>
            <a href={profile.resume} target="_blank" className={btn}>
              <Download className="size-4" /> Resume
            </a>
          </div>
        </Spotlight>
      </section>
    </>
  )
}

function SectionHeader({
  title,
  href,
  link,
  external,
}: {
  title: string
  href: string
  link: string
  external?: boolean
}) {
  const cls = 'inline-flex items-center gap-1 text-sm text-dim hover:text-ink'
  return (
    <div className="mb-6 flex items-end justify-between">
      <h2 className="text-2xl font-semibold tracking-tight text-ink">{title}</h2>
      {external ? (
        <a href={href} target="_blank" rel="noreferrer" className={cls}>
          {link} <ArrowUpRight className="size-3.5" />
        </a>
      ) : (
        <Link href={href} className={cls}>
          {link} <ArrowRight className="size-3.5" />
        </Link>
      )}
    </div>
  )
}
