import { education, experience, profile, projects, skills, now } from './site'
import type { HomelabStatus } from './homelab'

export type LineKind = 'in' | 'out' | 'err' | 'sys' | 'accent'
export type Line = { kind: LineKind; text: string }

export type TerminalContext = {
  notes: { slug: string; title: string }[]
  history: string[]
  navigate: (path: string) => void
  openUrl: (url: string) => void
  copy: (text: string) => Promise<boolean>
  close: () => void
  fetchHomelab: () => Promise<HomelabStatus>
}

export type CommandResult = Line[] | 'clear'

type Command = {
  desc: string
  usage?: string
  hidden?: boolean
  run: (args: string[], ctx: TerminalContext) => CommandResult | Promise<CommandResult>
}

const out = (...text: string[]): Line[] => text.map((t) => ({ kind: 'out', text: t }))
const err = (text: string): Line[] => [{ kind: 'err', text }]
const accent = (text: string): Line => ({ kind: 'accent', text })

const PAGES: Record<string, string> = {
  '~': '/',
  home: '/',
  projects: '/projects',
  notes: '/notes',
  homelab: '/homelab',
  about: '/about',
}

const EXTERNAL: Record<string, string> = {
  github: profile.links.github,
  linkedin: profile.links.linkedin,
  glow: profile.links.glow,
  resume: profile.resume,
}

const FILES = ['about.md', 'now.md', 'contact.md', 'resume.md', 'projects/', 'notes/', 'homelab/']

function resolveTarget(raw: string, ctx: TerminalContext): { path?: string; url?: string } | null {
  const t = raw
    .replace(/^\.?\/?/, '')
    .replace(/\/$/, '')
    .replace(/\.md$/, '')
    .toLowerCase()
  if (t in PAGES) return { path: PAGES[t] }
  if (t in EXTERNAL) return { url: EXTERNAL[t] }
  const [dir, slug] = t.split('/')
  if (dir === 'projects' && slug) {
    const p = projects.find((x) => x.slug === slug)
    if (p) return p.slug === 'homelab' ? { path: '/homelab' } : { path: `/projects/${p.slug}` }
  }
  if (dir === 'notes' && slug && ctx.notes.some((n) => n.slug === slug))
    return { path: `/notes/${slug}` }
  const p = projects.find((x) => x.slug === t)
  if (p) return { path: p.slug === 'homelab' ? '/homelab' : `/projects/${p.slug}` }
  return null
}

function go(target: string | undefined, ctx: TerminalContext): CommandResult {
  if (!target) return err('usage: open <page|project|link>   e.g. open projects, open glow')
  const r = resolveTarget(target, ctx)
  if (!r) return err(`open: ${target}: no such page. Try \`ls\`.`)
  if (r.path) {
    ctx.navigate(r.path)
    return [{ kind: 'sys', text: `→ navigating to ${r.path}` }]
  }
  ctx.openUrl(r.url!)
  return [{ kind: 'sys', text: `→ opening ${r.url}` }]
}

const NEOFETCH_ART = [
  '   ____  ______ ',
  '  / __ \\/ ____/ ',
  ' / / / / /_     ',
  '/ /_/ / __/     ',
  '\\____/_/        ',
  '                ',
]

export const COMMANDS: Record<string, Command> = {
  help: {
    desc: 'list commands',
    run: () => [
      accent('Available commands'),
      ...Object.entries(COMMANDS)
        .filter(([, c]) => !c.hidden)
        .map(([name, c]) => ({
          kind: 'out' as const,
          text: `  ${(c.usage ?? name).padEnd(20)} ${c.desc}`,
        })),
      {
        kind: 'sys',
        text: 'Tip: Tab autocompletes, ↑/↓ walks history, ` or Esc closes. Sessions sync across tabs.',
      },
    ],
  },
  whoami: {
    desc: 'who is this?',
    run: () => out(`${profile.name} — ${profile.title} @ ${profile.company} · ${profile.location}`),
  },
  about: { desc: 'short bio', run: () => out(profile.summary) },
  ls: {
    desc: 'list files',
    usage: 'ls [dir]',
    run: ([dir], ctx) => {
      const d = (dir ?? '').replace(/\/$/, '')
      if (!d || d === '~' || d === '.') return out(FILES.join('  '))
      if (d === 'projects') return out(projects.map((p) => p.slug).join('  '))
      if (d === 'notes') return out(ctx.notes.map((n) => n.slug).join('\n') || '(empty)')
      if (d === 'homelab') return out('status  roadmap.md  hardware.md')
      return err(`ls: ${dir}: No such file or directory`)
    },
  },
  cat: {
    desc: 'print a file',
    usage: 'cat <file>',
    run: ([file], ctx) => {
      const f = (file ?? '').replace(/^\.\//, '')
      switch (f) {
        case 'about.md':
          return out(profile.summary)
        case 'now.md':
          return [
            accent(`# Now (updated ${now.updated})`),
            ...out(...now.items.map((i) => `- ${i}`)),
          ]
        case 'contact.md':
          return out(
            `email     ${profile.email}`,
            `linkedin  ${profile.links.linkedin}`,
            `github    ${profile.links.github}`
          )
        case 'resume.md':
          return COMMANDS.experience.run([], ctx)
        case '':
          return err('usage: cat <file>')
      }
      const [dir, slug] = f.split('/')
      if (dir === 'projects') {
        const p = projects.find((x) => x.slug === slug)
        if (p)
          return [
            accent(`${p.title} — ${p.kicker}`),
            ...out(p.summary, `stack: ${p.stack.join(', ')}`),
          ]
      }
      if (dir === 'notes') {
        const n = ctx.notes.find((x) => x.slug === slug)
        if (n) return [accent(n.title), { kind: 'sys', text: `open notes/${n.slug} to read it` }]
      }
      return err(`cat: ${file}: No such file or directory`)
    },
  },
  open: { desc: 'go to a page or link', usage: 'open <target>', run: ([t], ctx) => go(t, ctx) },
  cd: {
    desc: 'alias for open',
    usage: 'cd <page>',
    hidden: true,
    run: ([t], ctx) => go(t ?? '~', ctx),
  },
  projects: {
    desc: 'what I have built',
    run: () => [
      ...projects.map((p) => ({
        kind: 'out' as const,
        text: `  ${p.slug.padEnd(20)} [${p.status}] ${p.kicker}`,
      })),
      { kind: 'sys', text: 'open <slug> for the case study' },
    ],
  },
  experience: {
    desc: 'work history',
    run: () =>
      experience
        .flatMap((r) => [
          accent(`${r.title} · ${r.period}`),
          { kind: 'sys' as const, text: `  ${r.company}` },
          ...r.bullets.map((b) => ({ kind: 'out' as const, text: `  • ${b}` })),
        ])
        .concat(
          education.map((e) => ({
            kind: 'out' as const,
            text: `🎓 ${e.school} — ${e.detail} (${e.date})`,
          }))
        ),
  },
  skills: {
    desc: 'tech stack',
    run: () =>
      Object.entries(skills).map(([k, v]) => ({
        kind: 'out' as const,
        text: `${k.padEnd(11)} ${v.join(', ')}`,
      })),
  },
  neofetch: {
    desc: 'system info',
    run: () => {
      const info = [
        `omar@${profile.handle}`,
        '----------------',
        `Role:     ${profile.title}`,
        `Company:  ${profile.company}`,
        `Location: ${profile.location}`,
        `Langs:    Go, Java, TypeScript, Python`,
        `Cloud:    AWS (EKS, ECS, Lambda)`,
        `Ops:      Kubernetes, Argo CD, GitHub Actions`,
        `AI:       Claude Code, Cursor, n8n`,
        `Uptime:   5+ years in production`,
      ]
      return info.map((t, i) => ({
        kind: i === 0 ? 'accent' : 'out',
        text: `${(NEOFETCH_ART[i] ?? '').padEnd(17)}${t}`,
      }))
    },
  },
  homelab: {
    desc: 'live NAS status',
    run: async (_a, ctx) => {
      try {
        const s = await ctx.fetchHomelab()
        const icon = { up: '●', down: '○', planned: '◌' }
        return [
          accent(
            s.mode === 'live'
              ? 'homelab — live'
              : 'homelab — provisioning (NAS ordered, not online yet)'
          ),
          ...s.services.map((x) => ({
            kind: (x.status === 'down' ? 'err' : 'out') as LineKind,
            text: `  ${icon[x.status]} ${x.name.padEnd(14)} ${x.status}`,
          })),
          ...(s.uptimeDays != null ? out(`  uptime ${s.uptimeDays}d`) : []),
          { kind: 'sys', text: 'open homelab for the build log' },
        ]
      } catch {
        return err('homelab: could not reach status endpoint')
      }
    },
  },
  ssh: {
    desc: 'connect to a host',
    usage: 'ssh <host>',
    hidden: true,
    run: async ([host], ctx) => {
      if (host !== 'homelab') return err(`ssh: Could not resolve hostname ${host ?? ''}`)
      const s = await ctx.fetchHomelab().catch(() => null)
      if (!s || s.mode === 'planned')
        return [
          { kind: 'sys', text: 'Connecting to homelab…' },
          ...err('ssh: connect to host homelab port 22: still in the shipping box 📦'),
        ]
      return [
        { kind: 'sys', text: 'Connecting to homelab…' },
        ...err('Permission denied (publickey). Nice try though 😉'),
      ]
    },
  },
  contact: {
    desc: 'copy my email',
    run: async (_a, ctx) => {
      const ok = await ctx.copy(profile.email)
      return [
        { kind: 'out', text: profile.email },
        { kind: 'sys', text: ok ? '✓ copied to clipboard' : 'copy failed — select it above' },
      ]
    },
  },
  email: { desc: 'alias for contact', hidden: true, run: (a, c) => COMMANDS.contact.run(a, c) },
  resume: {
    desc: 'open my resume (PDF)',
    run: (_a, ctx) => {
      ctx.openUrl(profile.resume)
      return [{ kind: 'sys', text: '→ opening resume.pdf' }]
    },
  },
  hire: {
    desc: 'start a conversation',
    hidden: true,
    run: (_a, ctx) => {
      ctx.openUrl(`mailto:${profile.email}?subject=${encodeURIComponent("Let's talk")}`)
      return [accent('Excellent choice.'), { kind: 'sys', text: '→ opening your mail client' }]
    },
  },
  history: {
    desc: 'command history',
    run: (_a, ctx) => out(...ctx.history.map((h, i) => `${String(i + 1).padStart(4)}  ${h}`)),
  },
  clear: { desc: 'clear the screen', run: () => 'clear' },
  date: { desc: 'current date', hidden: true, run: () => out(new Date().toString()) },
  pwd: { desc: 'print working dir', hidden: true, run: () => out('/home/omar') },
  echo: { desc: 'echo', hidden: true, run: (a) => out(a.join(' ')) },
  sudo: {
    desc: '',
    hidden: true,
    run: () => err('omar is not in the sudoers file. This incident will be reported.'),
  },
  rm: {
    desc: '',
    hidden: true,
    run: () => err('rm: nice try. This portfolio is immutable infrastructure.'),
  },
  vim: {
    desc: '',
    hidden: true,
    run: () => out('You are now trapped in vim. Just kidding — type `exit`.'),
  },
  exit: {
    desc: 'close the terminal',
    run: (_a, ctx) => {
      ctx.close()
      return []
    },
  },
}

export async function runCommand(input: string, ctx: TerminalContext): Promise<CommandResult> {
  const [name, ...args] = input.trim().split(/\s+/)
  const cmd = COMMANDS[name.toLowerCase()]
  if (!cmd) return err(`command not found: ${name}. Type \`help\`.`)
  return cmd.run(args, ctx)
}

/** Tab completion for the first word (commands) or second word (targets). */
export function complete(input: string, notes: { slug: string }[]): string | null {
  const parts = input.split(' ')
  const pool =
    parts.length === 1
      ? Object.keys(COMMANDS).filter((c) => !COMMANDS[c].hidden)
      : [
          ...FILES,
          ...Object.keys(PAGES),
          ...Object.keys(EXTERNAL),
          ...projects.map((p) => `projects/${p.slug}`),
          ...notes.map((n) => `notes/${n.slug}`),
        ]
  const word = parts[parts.length - 1]
  if (!word) return null
  const matches = pool.filter((p) => p.startsWith(word))
  if (!matches.length) return null
  let prefix = matches[0]
  for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1)
  parts[parts.length - 1] = matches.length === 1 && parts.length === 1 ? prefix + ' ' : prefix
  return parts.join(' ')
}

export const WELCOME: Line[] = [
  { kind: 'accent', text: `${profile.name} — ${profile.title}` },
  { kind: 'sys', text: 'Type `help` to get started. Try `neofetch`, `projects`, or `homelab`.' },
]
