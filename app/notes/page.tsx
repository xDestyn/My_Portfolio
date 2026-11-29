import type { Metadata } from 'next'
import { CATEGORIES, formatDate, getNotes } from '@/lib/notes'
import { PageHeader } from '@/components/page-header'
import { NotesList } from '@/components/notes-list'

export const metadata: Metadata = {
  title: 'Field Notes',
  description: 'Build logs, lessons, and things I have learned.',
}

export default function NotesPage() {
  const notes = getNotes()
  const dates = Object.fromEntries(notes.map((n) => [n.slug, formatDate(n.date)]))
  return (
    <>
      <PageHeader eyebrow="Field Notes" title="Build logs & lessons">
        Notes on the homelab, AI-first engineering, and whatever I&apos;m building, learning, or
        eating.
      </PageHeader>
      <NotesList notes={notes} categories={CATEGORIES} dates={dates} />
    </>
  )
}
