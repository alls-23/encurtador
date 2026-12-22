const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = process.env.PORT || 3000;
const DB = process.env.DB_FILE || path.join(__dirname, 'links.json');
const PAGE = path.join(__dirname, 'public', 'index.html');

const links = fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : {};

function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function parseUrl(text) {
  try {
    const url = new URL(text);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function shorten(url) {
  const existing = Object.keys(links).find((code) => links[code] === url);
  if (existing) return existing;
  let code;
  do code = crypto.randomBytes(4).toString('base64url');
  while (Object.hasOwn(links, code));
  links[code] = url;
  fs.writeFileSync(DB, JSON.stringify(links, null, 2));
  return code;
}

const server = http.createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(PAGE));
  }

  if (req.method === 'POST' && pathname === '/api/shorten') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 10_000) req.destroy();
    });
    req.on('end', () => {
      let url = null;
      try {
        url = parseUrl(JSON.parse(body).url);
      } catch {}
      if (!url) return send(res, 400, { error: 'Informe uma URL que comece com http:// ou https://' });
      send(res, 201, { code: shorten(url) });
    });
    return;
  }

  const code = pathname.slice(1);
  if (req.method === 'GET' && Object.hasOwn(links, code)) {
    res.writeHead(302, { Location: links[code] });
    return res.end();
  }

  send(res, 404, { error: 'Link não encontrado' });
});

server.listen(PORT, () => console.log(`Rodando em http://localhost:${PORT}`));
