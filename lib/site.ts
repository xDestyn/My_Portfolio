// Single source of truth for site content. Pages, the ⌘K palette, and the
// terminal all read from here, so update facts in one place.

export const profile = {
  name: 'Omar Flores',
  handle: 'xdestyn',
  title: 'Senior Software Engineer',
  company: 'LevelBlue',
  location: 'Chicago, IL',
  email: 'omar.flores.cs@outlook.com',
  resume: '/resume.pdf',
  url: 'https://omarflores.dev',
  tagline: 'Cloud-native systems, CI/CD, and AI-first engineering.',
  summary:
    'Senior Software Engineer with 5+ years building cloud-native microservices on AWS and CI/CD for cybersecurity platforms. I work AI-first with Cursor and Claude Code agents while owning system design, code review, and production on-call — and I ship full-stack products end to end.',
  links: {
    github: 'https://github.com/xDestyn',
    linkedin: 'https://www.linkedin.com/in/flores-omar/',
    glow: 'https://glowbyomar.com',
  },
}

export const metrics = [
  { value: 25, suffix: '+', label: 'production microservices on AWS' },
  { value: 75, suffix: '%', label: 'faster builds with parallel pipelines' },
  { value: 80, suffix: '%', label: 'faster deploys via automated releases' },
  { value: 40, suffix: '%', label: 'faster incident resolution' },
  { value: 90, suffix: '%', label: 'less regression testing time' },
  { value: 60, suffix: '%', label: 'more test coverage with Cypress' },
] as const

export type Role = {
  title: string
  period: string
  company: string
  location: string
  bullets: string[]
}

export const experience: Role[] = [
  {
    title: 'Senior Software Engineer',
    period: '2024 — Present',
    company: 'LevelBlue (formerly AT&T Cybersecurity)',
    location: 'Chicago, IL',
    bullets: [
      'Work AI-first: build with Cursor agents for implementation, refactoring, and tests while owning system design, specs, and code review — nearly doubling delivery throughput.',
      'Built a personal library of AI agent workflows (Claude Code skills) that automate Jira story creation from team templates, end-to-end story implementation, and Kubernetes troubleshooting.',
      'Piloted AI tools pre-rollout (early Cursor access) and presented AI context best practices org-wide.',
      'On call every other week as one of two engineers; helped cut incident resolution time by 40%.',
    ],
  },
  {
    title: 'Software Engineer',
    period: 'Sep 2022 — 2024',
    company: 'LevelBlue (formerly AT&T Cybersecurity)',
    location: 'Chicago, IL',
    bullets: [
      'Architected and deployed 25+ production microservices on AWS (EKS, ECS, Lambda) for reliability and scale.',
      'Cut build times 75% with parallel pipelines and deploy times 80% with automated releases.',
      'Built Cypress test suites that raised coverage by 60% and cut regression testing time by 90%.',
      'Built Grafana and Elasticsearch monitoring, speeding issue detection and resolution by 90%.',
    ],
  },
  {
    title: 'Software Engineer — Technology Development Program',
    period: 'Aug 2021 — Sep 2022',
    company: 'AT&T Cybersecurity',
    location: 'Chicago, IL',
    bullets: [
      'Rotated onto the AT&T Cybersecurity engineering team and converted to a full-time role.',
    ],
  },
]

export const education = [
  {
    school: 'University of Illinois at Chicago',
    detail: 'B.S. Computer Science, Minor in Mathematics',
    date: 'May 2021',
  },
  { school: 'ISC2', detail: 'Certified in Cybersecurity (CC)', date: 'June 2023' },
]

export const skills: Record<string, string[]> = {
  Languages: ['Go', 'Java', 'TypeScript', 'JavaScript', 'Python', 'SQL', 'Bash', 'PowerShell'],
  Frameworks: ['Nest.js', 'Express', 'Spring Boot', 'Vert.x', 'Echo', 'Gin', 'React', 'Next.js'],
  AWS: [
    'EKS',
    'ECS',
    'EC2',
    'Lambda',
    'S3',
    'Aurora RDS',
    'MSK (Kafka)',
    'OpenSearch',
    'IAM',
    'CloudWatch',
  ],
  DevOps: [
    'Kubernetes',
    'Docker',
    'Argo CD',
    'GitHub Actions',
    'Bitbucket',
    'Nexus',
    'Grafana',
    'Vercel',
  ],
  Databases: ['DynamoDB', 'PostgreSQL', 'MySQL', 'MongoDB', 'Elasticsearch', 'Supabase'],
  Testing: ['Cypress', 'Cucumber', 'Ginkgo', 'Gomega', 'Gomock', 'JUnit', 'Mockito', 'Jest'],
  AI: ['Claude Code', 'Cursor', 'Copilot', 'ChatGPT', 'Gemini', 'n8n', 'Context engineering'],
}

export type Project = {
  slug: string
  title: string
  kicker: string
  summary: string
  stack: string[]
  status: 'Live' | 'In progress' | 'Planned'
  href?: string
  image?: string
  problem: string
  built: string[]
  outcome: string
}

export const projects: Project[] = [
  {
    slug: 'glow-by-omar',
    title: 'Glow by Omar',
    kicker: 'Photography business · site + client gallery',
    summary:
      'My photography business, end to end: a booking site with Google Calendar holds and a Supabase client gallery with PIN access, watermarks, proofing, and payment-gated downloads.',
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Vercel', 'Google Calendar API', 'Claude Code'],
    status: 'Live',
    href: 'https://glowbyomar.com',
    image: '/photos/engagement-03.jpg',
    problem:
      'Booking clients over DMs and delivering photos through generic file-sharing links was slow, looked unprofessional, and gave away full-resolution images before payment.',
    built: [
      'A booking flow on Google Calendar that auto-holds requested slots and waits for my approval, plus a rate-limited contact form.',
      'A Supabase-backed client gallery: per-client PIN access, watermarked previews, proofing/favorites, and downloads unlocked only after payment.',
      'Both apps built with Claude Code, driven by project context files and custom skills — e.g. a proof-previews skill that exports my Lightroom picks as compressed client proofs.',
    ],
    outcome:
      'A real business running on software I own: clients book themselves, proof online, and pay to download — no manual back-and-forth.',
  },
  {
    slug: 'ai-email-triage',
    title: 'AI Email Triage',
    kicker: 'n8n · LLM automation',
    summary:
      'An n8n workflow that uses an LLM to rank incoming Outlook and Gmail email by priority and automatically file it.',
    stack: ['n8n', 'LLM', 'Gmail API', 'Microsoft Graph'],
    status: 'Live',
    problem:
      'Two inboxes, too much noise, and important mail buried under newsletters and notifications.',
    built: [
      'An n8n workflow that pulls new mail from Outlook and Gmail on a schedule.',
      'An LLM step that scores each message by priority and picks a destination folder/label.',
      'Automatic filing so only what matters stays in the inbox.',
    ],
    outcome:
      'Inbox zero without the effort. Next step: moving it off n8n Cloud onto my self-hosted homelab.',
  },
  {
    slug: 'claude-code-skills',
    title: 'Claude Code Skills Library',
    kicker: 'AI agent workflows',
    summary:
      'A personal library of Claude Code skills that turn repeatable engineering work into one-line agent workflows — at work and on my own projects.',
    stack: ['Claude Code', 'Cursor', 'Context engineering', 'Kubernetes', 'Jira'],
    status: 'Live',
    problem:
      'AI coding agents are only as good as the context you give them. Re-explaining team conventions every session wastes time and produces inconsistent results.',
    built: [
      'Jira story creation from team templates — consistent tickets in seconds.',
      'End-to-end story implementation: spec → code → tests → review, with me owning design and review.',
      'Kubernetes troubleshooting runbooks the agent can execute step by step.',
      'Personal skills like proof-previews (Lightroom → client proofs) and code-sync (keep every repo in ~/Code current with GitHub).',
    ],
    outcome:
      'Nearly doubled delivery throughput, and I presented AI context best practices org-wide after piloting Cursor pre-rollout.',
  },
  {
    slug: 'homelab',
    title: 'Homelab',
    kicker: 'UGREEN DXP4800 NAS · self-hosting',
    summary:
      'Self-hosting n8n and a media server on a 4-bay UGREEN NAS — cancelling SaaS subscriptions and running my own infrastructure at home.',
    stack: ['UGREEN NASync', 'Docker', 'n8n', 'Media server', 'Tailscale'],
    status: 'In progress',
    href: '/homelab',
    problem: 'Paying monthly for hosted automation, and media scattered across devices.',
    built: ['See the full build log on the homelab page.'],
    outcome: 'In progress — follow along on /homelab.',
  },
  {
    slug: 'this-site',
    title: 'This Portfolio',
    kicker: 'Next.js · terminal + ⌘K',
    summary:
      'The site you are on: a tile-grid portfolio with a ⌘K command palette and a drop-down terminal whose session is saved and synced across browser tabs.',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'MDX'],
    status: 'Live',
    href: 'https://github.com/xDestyn/My_Portfolio',
    problem:
      'My old site said a lot about vibes and very little about what I have actually shipped.',
    built: [
      '⌘K palette with fuzzy search over pages, projects, notes, and actions.',
      'Press ` for a drop-down terminal with real commands; history persists in localStorage and syncs across tabs via BroadcastChannel.',
      'A live homelab tile fed by a status endpoint on my NAS.',
    ],
    outcome: 'Recruiters get the facts in five seconds; engineers get a terminal to play with.',
  },
]

export const now = {
  updated: 'November 2026',
  items: [
    'Senior Software Engineer at LevelBlue, building with AI agents daily.',
    'Setting up a UGREEN DXP4800 NAS: self-hosted n8n + a media server.',
    'Shooting and editing for Glow by Omar.',
    'Writing build logs in Field Notes.',
  ],
}

export const photos = [
  { src: '/photos/lifestyle-03.jpg', alt: 'Person overlooking a forested valley', w: 1400, h: 933 },
  { src: '/photos/portraits-07.jpg', alt: 'Outdoor portrait session', w: 1400, h: 933 },
  { src: '/photos/pets-01.jpg', alt: 'Pet portrait', w: 933, h: 1400 },
  { src: '/photos/engagement-03.jpg', alt: 'Surprise proposal in a garden', w: 1400, h: 985 },
  { src: '/photos/lifestyle-05.jpg', alt: 'Lifestyle session', w: 1400, h: 933 },
  { src: '/photos/portraits-03.jpg', alt: 'Portrait session', w: 709, h: 1400 },
]
