// Life.OS: сервер синхронизации для домашнего компьютера или VPS (Node.js 18+).
// Запуск:  KEY=ваш_пароль PORT=8787 node server.js
// Данные хранятся в файле data.json рядом со скриптом.
const http = require('http'), fs = require('fs'), path = require('path');
const KEY = process.env.KEY, PORT = process.env.PORT || 8787, FILE = path.join(__dirname, 'data.json');
if (!KEY) { console.error('Задайте пароль: KEY=... node server.js'); process.exit(1); }
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS' };
http.createServer((req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  if (req.headers.authorization !== 'Bearer ' + KEY) { res.writeHead(401, cors); return res.end('Unauthorized'); }
  if (req.method === 'PUT') {
    let b = ''; req.on('data', c => { b += c; if (b.length > 5e6) req.destroy(); });
    req.on('end', () => { fs.writeFileSync(FILE, b); res.writeHead(200, cors); res.end('ok'); });
  } else if (fs.existsSync(FILE)) { res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }); res.end(fs.readFileSync(FILE)); }
  else { res.writeHead(204, cors); res.end(); }
}).listen(PORT, () => console.log('Life.OS sync: порт ' + PORT));
