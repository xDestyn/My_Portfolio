'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useUI } from './ui-provider'
import { complete, runCommand, WELCOME, type Line, type TerminalContext } from '@/lib/terminal'

const STORAGE_KEY = 'xdestyn.terminal.v1'
const CHANNEL = 'xdestyn-terminal'
const MAX_LINES = 400
const MAX_HISTORY = 100

type Session = { lines: Line[]; history: string[] }
const FRESH: Session = { lines: WELCOME, history: [] }

const LINE_STYLES: Record<Line['kind'], string> = {
  in: 'text-ink',
  out: 'text-muted',
  err: 'text-red-400',
  sys: 'text-dim',
  accent: 'text-accent',
}

function loadSession(): Session {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return FRESH
    const s = JSON.parse(raw) as Session
    return Array.isArray(s.lines) && Array.isArray(s.history) ? s : FRESH
  } catch {
    return FRESH
  }
}

/**
 * Terminal session persisted to localStorage and mirrored across tabs via
 * BroadcastChannel (falls back to the `storage` event where unsupported).
 */
function useSyncedSession() {
  // The terminal only renders client-side (it starts closed), so reading
  // localStorage in the initializer can't cause a hydration mismatch.
  const [session, setSession] = useState<Session>(() =>
    typeof window === 'undefined' ? FRESH : loadSession()
  )
  const ref = useRef(session)
  const channel = useRef<BroadcastChannel | null>(null)

  useEffect(() => {
    const receive = (s: Session) => {
      ref.current = s
      setSession(s)
    }
    if (typeof BroadcastChannel !== 'undefined') {
      channel.current = new BroadcastChannel(CHANNEL)
      channel.current.onmessage = (e) => receive(e.data as Session)
      return () => channel.current?.close()
    }
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) receive(JSON.parse(e.newValue))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((fn: (s: Session) => Session) => {
    const next = fn(ref.current)
    next.lines = next.lines.slice(-MAX_LINES)
    next.history = next.history.slice(-MAX_HISTORY)
    ref.current = next
    setSession(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {}
    channel.current?.postMessage(next)
  }, [])

  return [session, update] as const
}

export function Terminal() {
  const { terminalOpen, setTerminalOpen, notes } = useUI()
  const router = useRouter()
  const [session, update] = useSyncedSession()
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const historyIdx = useRef<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const restoreFocus = useRef<HTMLElement | null>(null)

  const close = useCallback(() => setTerminalOpen(false), [setTerminalOpen])

  useEffect(() => {
    if (terminalOpen) {
      restoreFocus.current = document.activeElement as HTMLElement | null
      requestAnimationFrame(() => inputRef.current?.focus())
    } else {
      restoreFocus.current?.focus?.()
    }
  }, [terminalOpen])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [session.lines, terminalOpen])

  const ctx = useMemo<TerminalContext>(
    () => ({
      notes,
      history: session.history,
      navigate: (p) => router.push(p),
      openUrl: (u) => {
        if (u.startsWith('mailto:')) window.location.href = u
        else window.open(u, '_blank', 'noopener,noreferrer')
      },
      copy: async (t) => {
        try {
          await navigator.clipboard.writeText(t)
          return true
        } catch {
          return false
        }
      },
      close,
      fetchHomelab: () => fetch('/api/homelab').then((r) => r.json()),
    }),
    [notes, session.history, router, close]
  )

  async function submit() {
    const cmd = input.trim()
    setInput('')
    historyIdx.current = null
    if (!cmd) {
      update((s) => ({ ...s, lines: [...s.lines, { kind: 'in', text: '' }] }))
      return
    }
    update((s) => ({
      lines: [...s.lines, { kind: 'in', text: cmd }],
      history: s.history[s.history.length - 1] === cmd ? s.history : [...s.history, cmd],
    }))
    setBusy(true)
    const result = await runCommand(cmd, ctx)
    setBusy(false)
    update((s) =>
      result === 'clear' ? { ...s, lines: [] } : { ...s, lines: [...s.lines, ...result] }
    )
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const h = session.history
    if (e.key === 'Enter') {
      e.preventDefault()
      if (!busy) submit()
    } else if (e.key === 'Escape') {
      close()
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const c = complete(input, notes)
      if (c) setInput(c)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!h.length) return
      const i = historyIdx.current == null ? h.length - 1 : Math.max(0, historyIdx.current - 1)
      historyIdx.current = i
      setInput(h[i])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIdx.current == null) return
      const i = historyIdx.current + 1
      historyIdx.current = i >= h.length ? null : i
      setInput(i >= h.length ? '' : h[i])
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault()
      update((s) => ({ ...s, lines: [] }))
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault()
      update((s) => ({ ...s, lines: [...s.lines, { kind: 'in', text: input + '^C' }] }))
      setInput('')
    }
  }

  return (
    <AnimatePresence>
      {terminalOpen && (
        <>
          <motion.div
            key="term-backdrop"
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.section
            key="term"
            role="dialog"
            aria-modal="true"
            aria-label="Terminal"
            className="fixed inset-x-0 top-0 z-50 mx-auto flex h-[60dvh] max-w-5xl flex-col overflow-hidden border-x border-b border-line-strong bg-surface/95 shadow-2xl shadow-black/60 backdrop-blur-xl sm:h-[52dvh] sm:rounded-b-2xl"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <header className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5" aria-hidden>
                  <span className="size-3 rounded-full bg-[#ff5f57]" />
                  <span className="size-3 rounded-full bg-[#febc2e]" />
                  <span className="size-3 rounded-full bg-[#28c840]" />
                </div>
                <span className="font-mono text-xs text-dim">omar@xdestyn: ~</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden items-center gap-1.5 font-mono text-[11px] text-dim sm:flex">
                  <span className="size-1.5 rounded-full bg-accent" /> session synced across tabs
                </span>
                <button
                  onClick={close}
                  className="rounded p-1 text-dim hover:text-ink"
                  aria-label="Close terminal"
                >
                  <X className="size-4" />
                </button>
              </div>
            </header>

            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed"
              onClick={() => inputRef.current?.focus()}
              aria-live="polite"
            >
              {session.lines.map((l, i) => (
                <div key={i} className={`whitespace-pre-wrap break-words ${LINE_STYLES[l.kind]}`}>
                  {l.kind === 'in' ? (
                    <>
                      <Prompt />
                      {l.text}
                    </>
                  ) : (
                    l.text || ' '
                  )}
                </div>
              ))}
              {busy && <div className="text-dim">…</div>}
              <div className="flex items-center">
                <Prompt />
                <input
                  ref={inputRef}
                  data-terminal-input="true"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  className="flex-1 bg-transparent text-ink caret-accent outline-none"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  aria-label="Terminal input"
                />
              </div>
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  )
}

function Prompt() {
  return (
    <span className="mr-2 select-none">
      <span className="text-accent">omar@xdestyn</span>
      <span className="text-dim">:~$</span>
    </span>
  )
}
