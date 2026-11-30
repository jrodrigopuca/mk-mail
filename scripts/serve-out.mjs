// Serves out/ under /mk-mail/, like GitHub Pages does, to check the static export locally.
// Usage: node scripts/serve-out.mjs [port]   (after `pnpm build`)
import { createReadStream, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const BASE = '/mk-mail'
const ROOT = join(import.meta.dirname, '..', 'out')
const PORT = Number(process.argv[2] ?? 4173)
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain', '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
}

function file(path) {
  try {
    const s = statSync(path)
    if (s.isFile()) return path
    if (s.isDirectory()) return file(join(path, 'index.html'))
  } catch {}
  return null
}

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  if (url.pathname === '/') return res.writeHead(302, { location: `${BASE}/` }).end()
  if (!url.pathname.startsWith(`${BASE}/`) && url.pathname !== BASE) return res.writeHead(404).end('Not under /mk-mail/')
  const rel = normalize(decodeURIComponent(url.pathname.slice(BASE.length))).replace(/^(\.\.[/\\])+/, '')
  const found = file(join(ROOT, rel))
  // Pages redirects /x to /x/ when x/ is a folder; here, the same.
  if (found && !url.pathname.endsWith('/') && found.endsWith('index.html') && !rel.endsWith('index.html')) {
    return res.writeHead(301, { location: `${url.pathname}/` }).end()
  }
  const path = found ?? join(ROOT, '404.html')
  res.writeHead(found ? 200 : 404, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' })
  createReadStream(path).pipe(res)
}).listen(PORT, () => console.log(`http://localhost:${PORT}${BASE}/`))
