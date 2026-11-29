import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: '/field-notes', destination: '/notes', permanent: true },
      { source: '/field-notes/:slug', destination: '/notes/:slug', permanent: true },
      { source: '/lab', destination: '/projects', permanent: true },
    ]
  },
}

export default nextConfig
