const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8080;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.data': 'application/octet-stream',
  '.br': 'application/octet-stream'
};

const server = http.createServer((req, res) => {
  // Normalize URL
  let safePath = path.normalize(decodeURIComponent(req.url)).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\') {
    safePath = '/index.html';
  }

  const filePath = path.join(__dirname, safePath);

  // Check if file exists
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    let contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const headers = {
      'Access-Control-Allow-Origin': '*',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    };

    // Specific headers for Unity WebGL files
    if (filePath.endsWith('.framework.js.br')) {
      contentType = 'application/javascript; charset=utf-8';
      headers['Content-Encoding'] = 'br';
    } else if (filePath.endsWith('.wasm.br')) {
      contentType = 'application/wasm';
      headers['Content-Encoding'] = 'br';
    } else if (filePath.endsWith('.data.br')) {
      contentType = 'application/octet-stream';
      headers['Content-Encoding'] = 'br';
    } else if (filePath.endsWith('.js.br')) {
      contentType = 'application/javascript; charset=utf-8';
      headers['Content-Encoding'] = 'br';
    }

    headers['Content-Type'] = contentType;
    headers['Content-Length'] = stats.size;

    res.writeHead(200, headers);
    const readStream = fs.createReadStream(filePath);
    readStream.pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`🎮 Roll a Ball Web server running at http://localhost:${PORT}/`);
});
