import type { NextConfig } from 'next'

// Static export for GitHub Pages: the site lives under https://<owner>.github.io/mk-mail/.
// Every route is rendered to HTML at build time; client components hydrate in the browser.
const basePath = '/mk-mail'

const nextConfig: NextConfig = {
  output: 'export',
  basePath,
  assetPrefix: basePath,
  // `/inbox/3/` -> `out/inbox/3/index.html`, which any static host (Pages included) serves
  // without rewrites.
  trailingSlash: true,
  // There is no image optimizer in a static export.
  images: { unoptimized: true },
  // Exposed to the client so plain URLs (the web app manifest, icons) can include it.
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
}

export default nextConfig
