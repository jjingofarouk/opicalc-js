import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { OpiCalc } from '../../src/index.mjs';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/client.js', ['client.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
]);

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

export function createDemoServer(client) {
  return createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'self'; frame-ancestors 'none'; base-uri 'none'");
    const host = req.headers.host || '';
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
      return json(res, 403, { error: 'Local access only.' });
    }
    const path = new URL(req.url, 'http://' + host).pathname;
    if (req.method === 'GET' && assets.has(path)) {
      const [file, type] = assets.get(path);
      res.writeHead(200, { 'Content-Type': type });
      return res.end(readFileSync(new URL(file, import.meta.url)));
    }
    if (path !== '/api/check' || req.method !== 'POST') return json(res, 404, { error: 'Not found.' });
    if (req.headers.origin && req.headers.origin !== 'http://' + host) {
      return json(res, 403, { error: 'Origin not allowed.' });
    }
    if (!req.headers['content-type']?.startsWith('application/json')) {
      return json(res, 415, { error: 'JSON required.' });
    }
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (Buffer.byteLength(body) > 4096) {
        return json(res, 413, { error: 'Request too large.' });
      }
    }
    let drugs;
    try { drugs = JSON.parse(body).drugs; } catch { return json(res, 400, { error: 'Invalid JSON.' }); }
    if (!Array.isArray(drugs) || drugs.length !== 2 ||
        drugs.some(d => typeof d !== 'string' || !/^[\p{L}\d ()-]{2,80}$/u.test(d.trim())) ||
        drugs[0].trim().toLowerCase() === drugs[1].trim().toLowerCase()) {
      return json(res, 400, { error: 'Enter two distinct drug names.' });
    }
    try {
      const result = await client.interactions.check(drugs[0].trim(), drugs[1].trim());
      return json(res, 200, result);
    } catch (error) {
      const status = [402, 429].includes(error.status) ? error.status : 502;
      return json(res, status, { error: status === 429 ? 'Rate limit reached. Try again later.' :
        status === 402 ? 'Your API plan does not permit this request.' : 'The API request failed.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const apiKey = process.env.OPICALC_API_KEY;
  if (!apiKey) {
    console.error('Set OPICALC_API_KEY to your OpiCalc sandbox key.');
    process.exitCode = 1;
  } else {
    const port = Number(process.env.PORT || 3000);
    createDemoServer(new OpiCalc({ apiKey })).listen(port, '127.0.0.1', () => {
      console.log('Open http://127.0.0.1:' + port);
    });
  }
}
