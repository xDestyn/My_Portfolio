import type { MetadataRoute } from 'next'
import { profile, projects } from '@/lib/site'
import { getNotes } from '@/lib/notes'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/projects', '/homelab', '/notes', '/about']
  return [
    ...pages.map((p) => ({ url: profile.url + p })),
    ...projects
      .filter((p) => p.slug !== 'homelab')
      .map((p) => ({ url: `${profile.url}/projects/${p.slug}` })),
    ...getNotes().map((n) => ({ url: `${profile.url}/notes/${n.slug}`, lastModified: n.date })),
  ]
}
