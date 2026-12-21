import { parseReport } from './public/import.js'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}
import { available, scan, sources } from './lib/history.mjs'

export function createApp(roots = sources(), imported = null) {
  let scanning = false
  return createServer(async (req, res) => {
    const host = '127.0.0.1:' + res.socket.localPort
    const send = (status, body, type = 'text/plain') => {
      res.writeHead(status, {
        'Content-Type': type,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy':
          "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
      })
      res.end(body)
    }
    if (req.headers.host !== host) return send(403, 'Use the local URL from your terminal.')
    try {
      if (req.method === 'POST' && req.url.startsWith('/api/')) {
        if (
          req.headers.origin !== 'http://' + host ||
          req.headers['content-type'] !== 'application/json'
        )
          return send(403, 'Forbidden')
        if (req.url === '/api/import' && imported)
          return send(200, JSON.stringify(imported), 'application/json')
        if (req.url === '/api/sources')
          return send(200, JSON.stringify(await available(roots)), 'application/json')
        if (req.url !== '/api/wrap') return send(404, 'Not found')
        let body = ''
        for await (const chunk of req) {
          body += chunk
          if (body.length > 1024) return send(413, 'Too large')
        }
        let input
        try {
          input = JSON.parse(body)
        } catch {
          return send(400, 'Invalid JSON')
        }
        const { agents, year } = input || {}
        if (
          !Array.isArray(agents) ||
          !agents.length ||
          agents.some((id) => typeof id !== 'string' || !Object.hasOwn(roots, id)) ||
          (year !== 'All time' &&
            !(Number.isInteger(year) && year >= 2023 && year <= new Date().getFullYear()))
        )
          return send(400, 'Invalid selection')
        if (scanning) return send(409, 'Already running')
        scanning = true
        try {
          const data = await scan({ agents, year }, roots)
          return send(200, JSON.stringify(data), 'application/json')
        } catch {
          return send(500, 'Scan failed')
        } finally {
          scanning = false
        }
      }
      const path = req.url === '/' ? '/index.html' : req.url
      if (req.method !== 'GET' || !/^\/(fonts\/)?[a-z2.-]+$/.test(path) || !types[extname(path)])
        return send(404, 'Not found')
      send(200, await readFile(new URL('./public' + path, import.meta.url)), types[extname(path)])
    } catch {
      send(404, 'Not found')
    }
  })
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv.indexOf('--input')
  let imported
  if (arg >= 0) {
    try {
      imported = parseReport(await readFile(process.argv[arg + 1], 'utf8'))
    } catch (e) {
      console.error('Cannot import JSON.', e.message)
      process.exit(1)
    }
  }
  const app = createApp(sources(), imported)
  app.listen(0, '127.0.0.1', () => {
    const url = 'http://127.0.0.1:' + app.address().port + (imported ? '/#import' : '/')
    console.log('Vibe Wrapped is running at ' + url + '\nPress Ctrl+C to quit.')
    if (!process.argv.includes('--no-open')) {
      const [exe, ...args] =
        process.platform === 'win32'
          ? ['rundll32.exe', 'url.dll,FileProtocolHandler', url]
          : [process.platform === 'darwin' ? 'open' : 'xdg-open', url]
      spawn(exe, args, { stdio: 'ignore', detached: true, windowsHide: true })
        .on('error', () => console.log('Open the URL above in your browser.'))
        .unref()
    }
  })
}
