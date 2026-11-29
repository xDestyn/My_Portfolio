'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useUI } from './ui-provider'

const SCRIPT: { cmd: string; out: string[] }[] = [
  { cmd: 'whoami', out: ['Omar Flores — Senior Software Engineer @ LevelBlue'] },
  { cmd: 'cat now.md', out: ['- Setting up a NAS homelab', '- Shooting for Glow by Omar'] },
  { cmd: 'ls projects', out: ['glow-by-omar  ai-email-triage  homelab …'] },
]

export function MiniTerminal() {
  const { setTerminalOpen } = useUI()
  const reduce = useReducedMotion()
  const [step, setStep] = useState(0) // which script entry
  const [typed, setTyped] = useState(0) // chars typed of current cmd

  useEffect(() => {
    if (reduce) return
    const entry = SCRIPT[step % SCRIPT.length]
    const done = typed >= entry.cmd.length
    const t = setTimeout(
      () => {
        if (!done) setTyped((n) => n + 1)
        else {
          setStep((s) => s + 1)
          setTyped(0)
        }
      },
      done ? 2600 : 70 + Math.random() * 60
    )
    return () => clearTimeout(t)
  }, [step, typed, reduce])

  const entry = SCRIPT[step % SCRIPT.length]
  const showOut = reduce || typed >= entry.cmd.length

  return (
    <button
      onClick={() => setTerminalOpen(true)}
      className="group flex h-full w-full flex-col p-6 text-left"
      aria-label="Open the interactive terminal"
    >
      <div className="flex items-center justify-between">
        <span className="eyebrow">Terminal</span>
        <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[11px] text-dim transition-colors group-hover:border-accent/40 group-hover:text-accent">
          press `
        </kbd>
      </div>
      <div className="mt-4 flex-1 font-mono text-[13px] leading-relaxed">
        <div>
          <span className="text-accent">omar@xdestyn</span>
          <span className="text-dim">:~$ </span>
          <span className="text-ink">{reduce ? entry.cmd : entry.cmd.slice(0, typed)}</span>
          <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-blink bg-accent" />
        </div>
        {showOut &&
          entry.out.map((l) => (
            <div key={l} className="text-muted">
              {l}
            </div>
          ))}
      </div>
      <p className="mt-3 text-xs text-dim">
        A real shell for this site. Try <span className="font-mono text-muted">neofetch</span>. It
        remembers your session across tabs.
      </p>
    </button>
  )
}
