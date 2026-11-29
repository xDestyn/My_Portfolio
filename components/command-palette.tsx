'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowUpRight,
  BookOpen,
  Copy,
  FileText,
  FolderGit2,
  Home,
  Search,
  ServerCog,
  SquareTerminal,
  User,
  type LucideIcon,
} from 'lucide-react'
import { useUI } from './ui-provider'
import { GitHubIcon, LinkedInIcon } from './icons'
import { profile, projects } from '@/lib/site'

type Item = {
  id: string
  group: 'Recent' | 'Pages' | 'Projects' | 'Notes' | 'Actions' | 'Links'
  label: string
  hint?: string
  keywords?: string
  icon: LucideIcon | typeof GitHubIcon
  run: () => void
}

const RECENT_KEY = 'xdestyn.palette.recent'

/** Subsequence fuzzy match; higher is better, -1 = no match. */
function score(query: string, text: string) {
  const q = query.toLowerCase()
  const t = text.toLowerCase()
  if (t.includes(q)) return 100 - t.indexOf(q)
  let ti = 0
  let gaps = 0
  for (const ch of q) {
    const found = t.indexOf(ch, ti)
    if (found === -1) return -1
    gaps += found - ti
    ti = found + 1
  }
  return 50 - gaps
}

function loadRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
  } catch {
    return []
  }
}

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen } = useUI()
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 1800)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <>
      <AnimatePresence>
        {paletteOpen && (
          <PaletteDialog key="palette" onClose={() => setPaletteOpen(false)} onToast={setToast} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full border border-line-strong bg-surface-2 px-4 py-2 text-sm text-ink shadow-lg"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/** Mounted fresh on every open, so query/selection reset naturally. */
function PaletteDialog({
  onClose: close,
  onToast: setToast,
}: {
  onClose: () => void
  onToast: (t: string) => void
}) {
  const { setTerminalOpen, notes } = useUI()
  const router = useRouter()
  const [query, setQueryRaw] = useState('')
  const [active, setActive] = useState(0)
  const [recent] = useState<string[]>(loadRecent)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const setQuery = (q: string) => {
    setQueryRaw(q)
    setActive(0)
  }

  const items = useMemo<Item[]>(() => {
    const go = (path: string) => () => router.push(path)
    const ext = (url: string) => () => window.open(url, '_blank', 'noopener,noreferrer')
    return [
      { id: 'home', group: 'Pages', label: 'Home', icon: Home, run: go('/') },
      { id: 'projects', group: 'Pages', label: 'Projects', icon: FolderGit2, run: go('/projects') },
      {
        id: 'homelab',
        group: 'Pages',
        label: 'Homelab',
        hint: 'NAS build log + live status',
        icon: ServerCog,
        run: go('/homelab'),
      },
      {
        id: 'notes',
        group: 'Pages',
        label: 'Field Notes',
        keywords: 'blog writing',
        icon: BookOpen,
        run: go('/notes'),
      },
      {
        id: 'about',
        group: 'Pages',
        label: 'About & Experience',
        keywords: 'work history skills education',
        icon: User,
        run: go('/about'),
      },
      ...projects.map<Item>((p) => ({
        id: `p:${p.slug}`,
        group: 'Projects',
        label: p.title,
        hint: p.kicker,
        keywords: p.stack.join(' '),
        icon: FolderGit2,
        run: go(p.slug === 'homelab' ? '/homelab' : `/projects/${p.slug}`),
      })),
      ...notes.map<Item>((n) => ({
        id: `n:${n.slug}`,
        group: 'Notes',
        label: n.title,
        icon: BookOpen,
        run: go(`/notes/${n.slug}`),
      })),
      {
        id: 'resume',
        group: 'Actions',
        label: 'Download resume',
        hint: 'PDF',
        keywords: 'cv',
        icon: FileText,
        run: ext(profile.resume),
      },
      {
        id: 'copy-email',
        group: 'Actions',
        label: 'Copy email address',
        hint: profile.email,
        keywords: 'contact mail',
        icon: Copy,
        run: () => {
          navigator.clipboard?.writeText(profile.email).catch(() => {})
          setToast('Email copied')
        },
      },
      {
        id: 'terminal',
        group: 'Actions',
        label: 'Open terminal',
        hint: '`',
        keywords: 'shell console cli',
        icon: SquareTerminal,
        run: () => setTerminalOpen(true),
      },
      {
        id: 'github',
        group: 'Links',
        label: 'GitHub',
        hint: 'xDestyn',
        icon: GitHubIcon,
        run: ext(profile.links.github),
      },
      {
        id: 'linkedin',
        group: 'Links',
        label: 'LinkedIn',
        icon: LinkedInIcon,
        run: ext(profile.links.linkedin),
      },
      {
        id: 'glow',
        group: 'Links',
        label: 'glowbyomar.com',
        hint: 'Photography',
        icon: ArrowUpRight,
        run: ext(profile.links.glow),
      },
    ]
  }, [notes, router, setTerminalOpen, setToast])

  const results = useMemo<Item[]>(() => {
    const q = query.trim()
    if (!q) {
      const rec = recent
        .map((id) => items.find((i) => i.id === id))
        .filter((i): i is Item => !!i)
        .map((i) => ({ ...i, group: 'Recent' as const }))
      return [...rec, ...items.filter((i) => !recent.includes(i.id))]
    }
    return items
      .map((i) => ({
        i,
        s: Math.max(score(q, i.label), score(q, `${i.hint ?? ''} ${i.keywords ?? ''}`) - 30),
      }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => b.s - a.s)
      .map((x) => x.i)
  }, [query, items, recent])

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    requestAnimationFrame(() => inputRef.current?.focus())
    return () => prev?.focus?.()
  }, [])

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  function select(item: Item) {
    const next = [item.id, ...recent.filter((r) => r !== item.id)].slice(0, 3)
    localStorage.setItem(RECENT_KEY, JSON.stringify(next))
    if (item.id !== 'terminal') close()
    item.run()
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (a + 1) % Math.max(results.length, 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + results.length) % Math.max(results.length, 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[active]) select(results[active])
    } else if (e.key === 'Escape') {
      close()
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={close}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-2xl shadow-black/60"
        initial={{ scale: 0.97, y: -8 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.97, y: -8 }}
        transition={{ type: 'spring', damping: 28, stiffness: 400 }}
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search className="size-4 text-dim" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, projects, notes, actions…"
            className="h-12 flex-1 bg-transparent text-sm text-ink placeholder:text-dim outline-none"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[active] ? `pi-${results[active].id}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-dim">
            esc
          </kbd>
        </div>

        <ul
          id="palette-list"
          ref={listRef}
          role="listbox"
          className="max-h-[50vh] overflow-y-auto p-2"
        >
          {results.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-dim">
              No results. Try the terminal — press <kbd className="font-mono text-muted">`</kbd>
            </li>
          )}
          {results.map((item, i) => {
            const header = i === 0 || results[i - 1].group !== item.group ? item.group : null
            const Icon = item.icon
            return (
              <li key={`${item.group}-${item.id}`} role="presentation">
                {header && <div className="eyebrow px-3 pt-3 pb-1.5">{header}</div>}
                <div
                  id={`pi-${item.id}`}
                  role="option"
                  aria-selected={i === active}
                  data-index={i}
                  onMouseMove={() => setActive(i)}
                  onClick={() => select(item)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                    i === active ? 'bg-surface-2 text-ink' : 'text-muted'
                  }`}
                >
                  <Icon
                    className={`size-4 shrink-0 ${i === active ? 'text-accent' : 'text-dim'}`}
                  />
                  <span className="truncate">{item.label}</span>
                  {item.hint && (
                    <span className="ml-auto truncate pl-4 text-xs text-dim">{item.hint}</span>
                  )}
                </div>
              </li>
            )
          })}
        </ul>

        <div className="flex items-center justify-between border-t border-line px-4 py-2 font-mono text-[11px] text-dim">
          <span>↑↓ navigate · ↵ select</span>
          <span>
            press <kbd className="text-muted">`</kbd> for the terminal
          </span>
        </div>
      </motion.div>
    </motion.div>
  )
}
