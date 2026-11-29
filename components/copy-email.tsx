'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { profile } from '@/lib/site'

export function CopyEmail({ className = '' }: { className?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(profile.email)
          setCopied(true)
          setTimeout(() => setCopied(false), 1600)
        } catch {
          window.location.href = `mailto:${profile.email}`
        }
      }}
      className={className}
    >
      {copied ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />}
      {copied ? 'Copied!' : 'Copy email'}
    </button>
  )
}
