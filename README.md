# omarflores.dev

Personal portfolio for Omar Flores, Senior Software Engineer. It's a tile-grid homepage with a **⌘K command palette** and a **drop-down terminal** (press `` ` ``) whose session is saved and synced across browser tabs.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · MDX (next-mdx-remote)

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
npm run lint
```

Tailwind is pinned to 4.1.x because Tailwind 4.2+ needs Node ≥ 22.12 (`require(esm)`). If you upgrade Node, you can unpin it.

## Where things live

| What                                                   | File                                                                                              |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| Profile, experience, metrics, projects, skills, photos | `lib/site.ts` (single source of truth)                                                            |
| Homelab hardware, services, roadmap, status contract   | `lib/homelab.ts`                                                                                  |
| Terminal commands                                      | `lib/terminal.ts`                                                                                 |
| Field Notes posts                                      | `content/notes/*.mdx` (frontmatter: title, date, category, tags, excerpt, optional `draft: true`) |
| Resume PDF                                             | `public/resume.pdf`                                                                               |
| Photos                                                 | `public/photos/`                                                                                  |

The palette, the terminal and the pages all read from `lib/site.ts`, so update facts there once.

## Terminal persistence

The session (output and history) is stored in `localStorage` under `xdestyn.terminal.v1` and broadcast over `BroadcastChannel('xdestyn-terminal')`, so every open tab stays in sync. Browsers without BroadcastChannel fall back to the `storage` event.

## Live homelab tile

`/api/homelab` proxies a status JSON published by the NAS and forwards only whitelisted fields (see `sanitizeStatus`). Until it's configured, the site shows the "Provisioning" roadmap state.

1. On the NAS, build an n8n workflow (Webhook → HTTP request to Uptime Kuma → Respond to Webhook) that returns:
   ```json
   {
     "updatedAt": "2026-12-01T12:00:00Z",
     "uptimeDays": 12,
     "workflowRuns24h": 48,
     "storage": { "usedTB": 1.2, "totalTB": 8 },
     "services": [
       { "name": "n8n", "status": "up" },
       { "name": "Media server", "status": "up" }
     ]
   }
   ```
2. Expose only that webhook with a Cloudflare Tunnel, and require a bearer token.
3. In Vercel, set `HOMELAB_STATUS_URL` and `HOMELAB_STATUS_TOKEN` (see `.env.example`).

## Old URLs

`/field-notes/*` → `/notes/*` and `/lab` → `/projects` are permanent redirects in `next.config.ts`.
