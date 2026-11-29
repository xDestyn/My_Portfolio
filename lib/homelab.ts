// Homelab content + the public status contract.
// The live tile only ever shows the whitelisted fields in HomelabStatus —
// nothing about the NAS itself (IPs, hostnames, ports) is ever exposed.

export const hardware = {
  // TODO: confirm exact model/specs once the box arrives (DXP4800 vs DXP4800 Plus).
  name: 'UGREEN NASync DXP4800',
  specs: ['4 drive bays', '2× M.2 NVMe slots', 'UGOS Pro + Docker'],
  drives: 'TBD — choosing drives & RAID level',
}

export type ServiceStatus = 'up' | 'down' | 'planned'

export type HomelabStatus = {
  mode: 'live' | 'planned'
  updatedAt: string
  uptimeDays?: number
  storage?: { usedTB: number; totalTB: number }
  workflowRuns24h?: number
  services: { name: string; status: ServiceStatus }[]
}

export const plannedServices: { name: string; role: string }[] = [
  { name: 'n8n', role: 'Self-hosted automation — replaces my n8n Cloud subscription' },
  {
    name: 'Media server',
    role: 'Movies, shows & music streamed to every device (Jellyfin vs Plex — evaluating)',
  },
  { name: 'Photo backup', role: 'RAW archive for Glow by Omar shoots + offsite copy' },
  { name: 'Tailscale', role: 'Private remote access without opening ports' },
  { name: 'Uptime Kuma', role: 'Health checks that feed the live tile on this site' },
]

export const phases = [
  {
    title: 'Hardware',
    detail: 'DXP4800 ordered. Pick drives, RAID level, and UPS.',
    state: 'active',
  },
  {
    title: 'Foundation',
    detail: 'UGOS Pro, Docker, Tailscale, backups, monitoring.',
    state: 'next',
  },
  {
    title: 'Migrate n8n',
    detail: 'Export workflows from n8n Cloud, self-host, cancel subscription.',
    state: 'next',
  },
  {
    title: 'Media server',
    detail: 'Library, transcoding, and clients on TV / phone.',
    state: 'next',
  },
  {
    title: 'Go live',
    detail: 'Publish a sanitized status feed so this site shows real uptime.',
    state: 'next',
  },
] as const

export const fallbackStatus: HomelabStatus = {
  mode: 'planned',
  updatedAt: new Date('2026-11-28').toISOString(),
  services: plannedServices.map((s) => ({ name: s.name, status: 'planned' as const })),
}

function num(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined
}

/** Keep only whitelisted fields from an untrusted upstream payload. */
export function sanitizeStatus(raw: unknown): HomelabStatus | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (!Array.isArray(r.services)) return null
  const services = r.services
    .filter((s): s is Record<string, unknown> => !!s && typeof s === 'object')
    .map((s) => ({
      name: String(s.name ?? '').slice(0, 40),
      status: (['up', 'down', 'planned'].includes(s.status as string)
        ? s.status
        : 'down') as ServiceStatus,
    }))
    .filter((s) => s.name)
    .slice(0, 12)
  const storage =
    r.storage && typeof r.storage === 'object'
      ? {
          usedTB: num((r.storage as Record<string, unknown>).usedTB) ?? 0,
          totalTB: num((r.storage as Record<string, unknown>).totalTB) ?? 0,
        }
      : undefined
  return {
    mode: 'live',
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date().toISOString(),
    uptimeDays: num(r.uptimeDays),
    workflowRuns24h: num(r.workflowRuns24h),
    storage: storage && storage.totalTB > 0 ? storage : undefined,
    services,
  }
}
