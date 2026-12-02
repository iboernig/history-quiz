'use strict';
const http = require('http');
const fs   = require('fs');
const path = require('path');
const os   = require('os');

const PORT = Number(process.env.PORT) || 3000;

// Use a writable directory for state — /app is read-only in many container setups
function resolveDataPath() {
  const local = path.join(__dirname, 'game-data.json');
  try { fs.accessSync(__dirname, fs.constants.W_OK); return local; }
  catch { return path.join(os.tmpdir(), 'game-data.json'); }
}
const DATA = resolveDataPath();
const { PUZZLES } = require('./puzzles.js');
const N = PUZZLES.length;

// ── State helpers ──────────────────────────────────────────────
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function blank() {
  return { puzzleIdx: 0, phase: 'playing', puzzleOrder: shuffle([...Array(N).keys()]), results: [] };
}
function readG() {
  try {
    const g = JSON.parse(fs.readFileSync(DATA, 'utf8'));
    if (!g.puzzleOrder) g.puzzleOrder = [...Array(N).keys()]; // compat with old saves
    return g;
  } catch { return blank(); }
}
function writeG(g) { fs.writeFileSync(DATA, JSON.stringify(g, null, 2)); }

// ── Static file routing ────────────────────────────────────────
const STATIC = {
  '/':           'past-puzzle-turnier.html',
  '/host':       'past-puzzle-turnier-host.html',
  '/puzzles.js': 'puzzles.js'
};
const MIME = {
  '.html': 'text/html;charset=utf-8',
  '.js':   'application/javascript'
};

// ── Server ─────────────────────────────────────────────────────
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  const u = new URL(req.url, 'http://x');

  // Static files
  if (!u.pathname.startsWith('/api/')) {
    const file = STATIC[u.pathname];
    if (!file) { send(res, 404, { error: 'Not found' }); return; }
    const full = path.join(__dirname, file);
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'text/plain' });
    fs.createReadStream(full).pipe(res);
    return;
  }

  // Buffer POST body (max 4 KB)
  let body = '';
  req.on('data', chunk => {
    body += chunk;
    if (body.length > 4096) { body = '{}'; req.socket.destroy(); }
  });
  req.on('end', () => {
    let b = {}; try { b = JSON.parse(body); } catch {}
    handleApi(req, res, u.pathname, b);
  });
}).listen(PORT, '0.0.0.0', () => {
  const pad = s => s.padEnd(40);
  console.log('\n╔══════════════════════════════════════════════╗');
  console.log('║   Past Puzzle — Turniermodus                  ║');
  console.log('╠══════════════════════════════════════════════╣');
  console.log(`║   Spieler : ${pad(`http://localhost:${PORT}`)} ║`);
  console.log(`║   Host    : ${pad(`http://localhost:${PORT}/host`)} ║`);
  for (const [iface, addrs] of Object.entries(os.networkInterfaces()))
    for (const a of addrs)
      if (a.family === 'IPv4' && !a.internal) {
        const label = iface.padEnd(14);
        console.log(`║   [${label}]  Spieler : http://${a.address}:${PORT}`);
        console.log(`║                        Host    : http://${a.address}:${PORT}/host`);
      }
  console.log(`╠══════════════════════════════════════════════╣`);
  console.log(`║   ${N} Rätsel geladen. Strg+C zum Beenden.      ║`);
  console.log(`║   Spielstand: ${DATA.slice(-40).padEnd(31)} ║`);
  console.log('╚══════════════════════════════════════════════╝\n');
});

// ── API helpers ────────────────────────────────────────────────
function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function handleApi(req, res, p, b) {
  const g = readG();

  // GET /api/state — returns current game state
  if (req.method === 'GET' && p === '/api/state') {
    send(res, 200, { puzzleIdx: g.puzzleIdx, phase: g.phase, n: N, puzzleOrder: g.puzzleOrder, results: g.results });
    return;
  }

  // POST /api/submit — record a player result (idempotent)
  if (req.method === 'POST' && p === '/api/submit') {
    const { name, puzzleIdx, correct, attempts } = b;
    if (!name || typeof puzzleIdx !== 'number' || typeof correct !== 'boolean' || typeof attempts !== 'number')
      return send(res, 400, { error: 'Bad data' });
    const dup = g.results.find(r => r.name === name && r.puzzleIdx === puzzleIdx);
    if (!dup) {
      g.results.push({
        name:      String(name).trim().slice(0, 24),
        puzzleIdx,
        correct,
        attempts,
        t: Date.now()
      });
      writeG(g);
      // Auto-advance when every known player has submitted the current puzzle
      const players = [...new Set(g.results.map(r => r.name))];
      const curDone = new Set(g.results.filter(r => r.puzzleIdx === g.puzzleIdx).map(r => r.name));
      if (players.length > 0 && players.every(n => curDone.has(n))) {
        if (g.puzzleIdx < N - 1) { g.puzzleIdx++; } else { g.phase = 'final'; }
        writeG(g);
      }
    }
    send(res, 200, { ok: true });
    return;
  }

  // POST /api/next — host advances to next puzzle (or sets phase=final)
  if (req.method === 'POST' && p === '/api/next') {
    if (g.puzzleIdx < N - 1) {
      g.puzzleIdx++;
    } else {
      g.phase = 'final';
    }
    writeG(g);
    send(res, 200, { ok: true, puzzleIdx: g.puzzleIdx, phase: g.phase });
    return;
  }

  // POST /api/reset — host starts a new game
  if (req.method === 'POST' && p === '/api/reset') {
    writeG(blank());
    send(res, 200, { ok: true });
    return;
  }

  send(res, 404, { error: `Unknown endpoint: ${p}` });
}
