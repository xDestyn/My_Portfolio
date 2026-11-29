'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { NoteMeta } from '@/lib/notes'

export function NotesList({
  notes,
  categories,
  dates,
}: {
  notes: NoteMeta[]
  categories: readonly string[]
  dates: Record<string, string>
}) {
  const [cat, setCat] = useState<string | null>(null)
  const present = categories.filter((c) => notes.some((n) => n.category === c))
  const shown = cat ? notes.filter((n) => n.category === cat) : notes

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {[null, ...present].map((c) => (
          <button
            key={c ?? 'all'}
            onClick={() => setCat(c)}
            aria-pressed={cat === c}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              cat === c
                ? 'border-accent/40 bg-accent/10 text-accent'
                : 'border-line text-dim hover:text-ink'
            }`}
          >
            {c ?? 'All'}
          </button>
        ))}
      </div>
      <ul className="divide-y divide-line border-y border-line">
        {shown.map((n) => (
          <li key={n.slug}>
            <Link
              href={`/notes/${n.slug}`}
              className="group flex flex-col gap-1 py-6 sm:flex-row sm:items-baseline sm:gap-6"
            >
              <span className="w-28 shrink-0 font-mono text-xs text-dim">{dates[n.slug]}</span>
              <span className="flex-1">
                <span className="text-lg text-ink group-hover:text-accent">{n.title}</span>
                <span className="mt-1 block text-sm text-muted">{n.excerpt}</span>
                <span className="mt-2 flex flex-wrap gap-2 font-mono text-[11px] text-dim">
                  {n.tags.map((t) => (
                    <span key={t}>#{t}</span>
                  ))}
                </span>
              </span>
              <span className="eyebrow">
                {n.category} · {n.readingMinutes} min
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
