'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Command, SquareTerminal } from 'lucide-react'
import { useUI } from './ui-provider'

const LINKS = [
  { href: '/projects', label: 'Projects' },
  { href: '/homelab', label: 'Homelab' },
  { href: '/notes', label: 'Notes' },
  { href: '/about', label: 'About' },
]

export function Nav() {
  const pathname = usePathname()
  const { setPaletteOpen, setTerminalOpen } = useUI()

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg/70 backdrop-blur-xl">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3">
        Skip to content
      </a>
      <nav className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="font-mono text-sm text-ink">
          <span className="text-accent">~/</span>omar
        </Link>
        <ul className="flex flex-1 items-center gap-1 overflow-x-auto text-sm">
          {LINKS.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + '/')
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-md px-2.5 py-1.5 transition-colors ${
                    active ? 'text-ink' : 'text-dim hover:text-ink'
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTerminalOpen(true)}
            className="flex items-center gap-1.5 rounded-md border border-line px-2 py-1.5 text-dim transition-colors hover:border-line-strong hover:text-ink"
            aria-label="Open terminal (backtick)"
            title="Terminal ( ` )"
          >
            <SquareTerminal className="size-4" />
            <kbd className="hidden font-mono text-[11px] sm:inline">`</kbd>
          </button>
          <button
            onClick={() => setPaletteOpen(true)}
            className="flex items-center gap-1.5 rounded-md border border-line px-2 py-1.5 text-dim transition-colors hover:border-line-strong hover:text-ink"
            aria-label="Open command palette (Command K)"
            title="Command palette ( ⌘K )"
          >
            <Command className="size-4" />
            <kbd className="hidden font-mono text-[11px] sm:inline">K</kbd>
          </button>
        </div>
      </nav>
    </header>
  )
}
