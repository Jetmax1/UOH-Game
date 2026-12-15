// Vite setup for the new 3D campus game (campus/), built on the MIT "campus-toolkit"
// starter from Stanford Simulator (see LICENSE-campus-toolkit).
//
//   npm run campus        dev server on http://127.0.0.1:5390
//   npm run campus:build  production build into dist-campus/
//
// The toolkit's own tools/serve.py is replaced by this config: no caching in dev,
// localhost only, and POST /__snap/<name>.png saves toolkit.snap() images to
// campus/.snaps/ so agents can look at what they rendered.
import { defineConfig } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PORT = 5390;

function snapshots() {
  return {
    name: 'campus-snapshots',
    configureServer(server) {
      server.middlewares.use('/__snap/', (req, res, next) => {
        if (req.method !== 'POST') return next();
        const ok = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
        const origin = req.headers.origin;
        if (!ok.includes(req.headers.host) || (origin && !ok.includes(origin.split('://').pop()))) {
          res.statusCode = 403;
          return res.end();
        }
        const name = basename(req.url || '');
        if (!/^[\w.-]+\.png$/.test(name)) {
          res.statusCode = 404;
          return res.end();
        }
        const parts = [];
        let size = 0;
        req.on('data', (c) => {
          size += c.length;
          if (size > 50_000_000) req.destroy();
          else parts.push(c);
        });
        req.on('end', () => {
          mkdirSync(join(ROOT, '.snaps'), { recursive: true });
          writeFileSync(join(ROOT, '.snaps', name), Buffer.concat(parts));
          res.statusCode = 204;
          res.end();
        });
      });
    }
  };
}

export default defineConfig({
  root: ROOT,
  base: './',
  plugins: [snapshots()],
  server: {
    host: '127.0.0.1',
    port: PORT,
    strictPort: true,
    headers: { 'Cache-Control': 'no-store' }
  },
  build: {
    outDir: join(ROOT, '..', 'dist-campus'),
    emptyOutDir: true,
    sourcemap: false
  }
});
