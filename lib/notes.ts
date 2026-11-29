import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

export const CATEGORIES = ['Build', 'Learn', 'Go', 'Eat'] as const
export type Category = (typeof CATEGORIES)[number]

export type NoteMeta = {
  slug: string
  title: string
  date: string
  category: Category
  tags: string[]
  excerpt: string
  readingMinutes: number
}

const DIR = path.join(process.cwd(), 'content/notes')

function read(file: string) {
  const raw = fs.readFileSync(path.join(DIR, file), 'utf8')
  const { data, content } = matter(raw)
  const meta: NoteMeta = {
    slug: file.replace(/\.mdx?$/, ''),
    title: String(data.title),
    date: String(data.date),
    category: (data.category ?? 'Build') as Category,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    excerpt: String(data.excerpt ?? ''),
    readingMinutes: Math.max(1, Math.round(content.split(/\s+/).length / 220)),
  }
  return { meta, content, draft: Boolean(data.draft) }
}

export function getNotes(): NoteMeta[] {
  if (!fs.existsSync(DIR)) return []
  return fs
    .readdirSync(DIR)
    .filter((f) => /\.mdx?$/.test(f))
    .map(read)
    .filter((n) => !n.draft || process.env.NODE_ENV === 'development')
    .map((n) => n.meta)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function getNote(slug: string) {
  for (const ext of ['.mdx', '.md']) {
    if (fs.existsSync(path.join(DIR, slug + ext))) return read(slug + ext)
  }
  return null
}

export function formatDate(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
