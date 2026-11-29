'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { CommandPalette } from './command-palette'
import { Terminal } from './terminal'

type NoteLink = { slug: string; title: string }

type UI = {
  paletteOpen: boolean
  terminalOpen: boolean
  setPaletteOpen: (v: boolean) => void
  setTerminalOpen: (v: boolean) => void
  notes: NoteLink[]
}

const UIContext = createContext<UI | null>(null)

export function useUI() {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI must be used inside <UIProvider>')
  return ctx
}

function isTypingTarget(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
}

export function UIProvider({ notes, children }: { notes: NoteLink[]; children: React.ReactNode }) {
  const [paletteOpen, setPaletteOpenRaw] = useState(false)
  const [terminalOpen, setTerminalOpenRaw] = useState(false)

  // Only one overlay at a time.
  const setPaletteOpen = useCallback((v: boolean) => {
    setPaletteOpenRaw(v)
    if (v) setTerminalOpenRaw(false)
  }, [])
  const setTerminalOpen = useCallback((v: boolean) => {
    setTerminalOpenRaw(v)
    if (v) setPaletteOpenRaw(false)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpenRaw((p) => {
          if (!p) setTerminalOpenRaw(false)
          return !p
        })
        return
      }
      // Backtick toggles the terminal (Quake-style), unless typing elsewhere.
      if (e.key === '`' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const inTerminal =
          e.target instanceof HTMLElement && e.target.dataset.terminalInput === 'true'
        if (isTypingTarget(e.target) && !inTerminal) return
        e.preventDefault()
        setTerminalOpenRaw((t) => {
          if (!t) setPaletteOpenRaw(false)
          return !t
        })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const value = useMemo(
    () => ({ paletteOpen, terminalOpen, setPaletteOpen, setTerminalOpen, notes }),
    [paletteOpen, terminalOpen, setPaletteOpen, setTerminalOpen, notes]
  )

  return (
    <UIContext.Provider value={value}>
      <MotionConfig reducedMotion="user">
        {children}
        <CommandPalette />
        <Terminal />
      </MotionConfig>
    </UIContext.Provider>
  )
}
