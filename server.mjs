import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PORT = Number(process.env.PORT) || 3000;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let cleanPath;
  try {
    cleanPath = decodeURIComponent(urlPath);
  } catch {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  if (cleanPath === '/Toeic' || cleanPath.startsWith('/Toeic/')) {
    cleanPath = cleanPath.slice(6) || '/';
  }
  if (cleanPath === '/') cleanPath = '/index.html';

  const rel = cleanPath.replace(/^\/+/, '');
  const fullPath = path.resolve(ROOT, rel);
  if (!fullPath.startsWith(ROOT + path.sep) && fullPath !== ROOT) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, st) => {
    let target = fullPath;
    if (!err && st.isDirectory()) {
      target = path.join(fullPath, 'index.html');
    }
    fs.readFile(target, (readErr, data) => {
      if (readErr) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      const ext = path.extname(target).toLowerCase();
      const isDataJson = target.includes(`${path.sep}data${path.sep}`) && ext === '.json';
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': isDataJson ? 'no-cache' : 'no-store',
      });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  });
});

server.on('error', (err) => {
  console.error(`TOEIC Dictionary dev server failed on port ${PORT}:`, err?.message || err);
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`TOEIC Dictionary dev server listening on http://0.0.0.0:${PORT}`);
});

const shutdown = () => {
  server.closeAllConnections?.();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
