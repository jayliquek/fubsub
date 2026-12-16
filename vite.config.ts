import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Serves /api/* from the api/ folder during `vite` and `vite preview`, so
 * live trains work locally the same way Vercel runs them in production.
 */
function apiRoutes(): Plugin {
  const handle = (load: (path: string) => Promise<Record<string, unknown>>) =>
    async (req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse, next: () => void) => {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const name = url.pathname.match(/^\/api\/([a-z-]+)$/)?.[1]
      if (!name) return next()
      try {
        const mod = await load(`/api/${name}.ts`)
        const GET = mod.GET as (r: Request) => Promise<Response>
        const out = await GET(new Request(url))
        res.statusCode = out.status
        out.headers.forEach((v, k) => res.setHeader(k, v))
        res.end(Buffer.from(await out.arrayBuffer()))
      } catch (e) {
        res.statusCode = 500
        res.end(String(e))
      }
    }
  return {
    name: 'funsub-api',
    configureServer(server) {
      server.middlewares.use(handle((p) => server.ssrLoadModule(p)))
    },
    async configurePreviewServer(server) {
      const { createServer } = await import('vite')
      const vite = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' })
      server.middlewares.use(handle((p) => vite.ssrLoadModule(p)))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiRoutes()],
})
