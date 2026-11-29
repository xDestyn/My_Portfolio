import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { ArrowLeft } from 'lucide-react'
import { formatDate, getNote, getNotes } from '@/lib/notes'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return getNotes().map((n) => ({ slug: n.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const note = getNote((await params).slug)
  if (!note) return {}
  return {
    title: note.meta.title,
    description: note.meta.excerpt,
    openGraph: { type: 'article', title: note.meta.title, description: note.meta.excerpt },
  }
}

export default async function NotePage({ params }: Props) {
  const note = getNote((await params).slug)
  if (!note) notFound()
  const { meta, content } = note

  return (
    <article className="mx-auto max-w-2xl">
      <Link
        href="/notes"
        className="inline-flex items-center gap-1 text-sm text-dim hover:text-ink"
      >
        <ArrowLeft className="size-3.5" /> Field Notes
      </Link>
      <header className="mt-6 mb-10 border-b border-line pb-8">
        <div className="flex flex-wrap gap-3 font-mono text-xs text-dim">
          <span className="text-accent">{meta.category}</span>
          <span>{formatDate(meta.date)}</span>
          <span>{meta.readingMinutes} min read</span>
        </div>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-ink">{meta.title}</h1>
        <p className="mt-3 text-lg text-muted">{meta.excerpt}</p>
      </header>
      <div className="prose prose-invert prose-zinc max-w-none prose-headings:font-semibold prose-headings:tracking-tight prose-a:text-accent prose-a:no-underline hover:prose-a:underline prose-code:before:content-none prose-code:after:content-none prose-pre:border prose-pre:border-line prose-pre:bg-surface">
        <MDXRemote source={content} />
      </div>
    </article>
  )
}
