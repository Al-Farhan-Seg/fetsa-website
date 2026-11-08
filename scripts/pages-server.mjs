// A static server that answers the way Cloudflare Pages does, for the scripts that measure the
// built site. `vite preview` serves the root shell for /about (only /about/ finds its folder),
// and answers 200 for every unknown address, so it cannot show what a prerendered page or the
// 404 looks like in production. Pages: an exact file, then `<path>.html`, then `<path>/index.html`
// (a trailing slash is redirected away), otherwise `404.html` with status 404.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'
import { brotliCompressSync, constants, gzipSync } from 'node:zlib'

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
}

// Pages compresses text responses (Brotli, else gzip), so transfer sizes here match production.
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt', '.xml'])
const compressed = new Map()
function encode(file, body, accept) {
  const kind = accept.includes('br') ? 'br' : accept.includes('gzip') ? 'gzip' : undefined
  if (!kind || !COMPRESSIBLE.has(extname(file))) return { body }
  const key = `${kind}:${file}`
  if (!compressed.has(key)) {
    compressed.set(
      key,
      kind === 'br'
        ? brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } })
        : gzipSync(body, { level: 9 }),
    )
  }
  return { body: compressed.get(key), encoding: kind }
}

const isFile = (path) => existsSync(path) && statSync(path).isFile()

/** Starts the server and resolves with `{ port, close }`. */
export function startPagesServer(dir, port) {
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost')
    const pathname = decodeURIComponent(url.pathname)
    const safe = normalize(pathname).replace(/^[/\\]+/, '')
    if (safe.includes('..')) {
      response.writeHead(400).end()
      return
    }
    if (pathname.length > 1 && pathname.endsWith('/')) {
      response.writeHead(308, { Location: pathname.replace(/\/+$/, '') + url.search }).end()
      return
    }
    const candidates = [join(dir, safe), join(dir, `${safe}.html`), join(dir, safe, 'index.html')]
    const found = candidates.find(isFile)
    const file = found ?? join(dir, '404.html')
    const status = found ? 200 : 404
    if (!isFile(file)) {
      response.writeHead(404).end('Not found')
      return
    }
    const { body, encoding } = encode(
      file,
      readFileSync(file),
      String(request.headers['accept-encoding'] ?? ''),
    )
    response.writeHead(status, {
      'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-cache',
      Vary: 'Accept-Encoding',
      ...(encoding ? { 'Content-Encoding': encoding } : {}),
    })
    response.end(body)
  })
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, () => {
      resolve({ port, close: () => server.close() })
    })
  })
}
