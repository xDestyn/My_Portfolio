import { NextResponse } from 'next/server'
import { fallbackStatus, sanitizeStatus } from '@/lib/homelab'

// Proxies a status JSON published by the NAS (e.g. an n8n webhook behind a
// Cloudflare Tunnel). Set HOMELAB_STATUS_URL (+ optional HOMELAB_STATUS_TOKEN)
// in Vercel. Until then, the planned roadmap state is returned.
export async function GET() {
  const url = process.env.HOMELAB_STATUS_URL
  if (!url) return NextResponse.json(fallbackStatus)

  try {
    const res = await fetch(url, {
      headers: process.env.HOMELAB_STATUS_TOKEN
        ? { Authorization: `Bearer ${process.env.HOMELAB_STATUS_TOKEN}` }
        : undefined,
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(4000),
    })
    if (!res.ok) throw new Error(`status ${res.status}`)
    const status = sanitizeStatus(await res.json())
    if (!status) throw new Error('bad payload')
    return NextResponse.json(status)
  } catch {
    // NAS unreachable: report it honestly instead of pretending it's up.
    return NextResponse.json({
      ...fallbackStatus,
      mode: 'live',
      updatedAt: new Date().toISOString(),
      services: fallbackStatus.services.map((s) => ({ ...s, status: 'down' })),
    })
  }
}
