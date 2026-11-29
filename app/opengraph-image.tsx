import { ImageResponse } from 'next/og'
import { metrics, profile } from '@/lib/site'

export const alt = `${profile.name} — ${profile.title}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OG() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: '#09090b',
        color: '#f4f4f5',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', fontSize: 28, color: '#4ade80', fontFamily: 'monospace' }}>
        ~/omar
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -2 }}>{profile.name}</div>
        <div style={{ fontSize: 38, color: '#a1a1aa', marginTop: 8 }}>
          {`${profile.title} · ${profile.tagline}`}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 24 }}>
        {metrics.slice(0, 4).map((m) => (
          <div
            key={m.label}
            style={{
              display: 'flex',
              flexDirection: 'column',
              padding: '18px 24px',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 16,
              width: 240,
            }}
          >
            <div style={{ fontSize: 44, fontWeight: 700 }}>{`${m.value}${m.suffix}`}</div>
            <div style={{ fontSize: 18, color: '#a1a1aa' }}>{m.label}</div>
          </div>
        ))}
      </div>
    </div>,
    size
  )
}
