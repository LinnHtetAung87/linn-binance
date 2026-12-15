'use strict';
/* Linn Binance (DEMO) — shared DB / seed / market-data / trading helpers.
   DEMO crypto exchange: fictional balances, simulated orders, NO real trading,
   NO real deposits/withdrawals, NO real money ever moves. Market prices come
   from the free CoinGecko public API when reachable, else labelled seed prices.
   Persistence: Neon Postgres via `pg` when DATABASE_URL is set (tables bin_*,
   auto-created + seeded), otherwise an in-memory seed fallback (ephemeral). */
const crypto = require('crypto');
let Pool = null; try { ({ Pool } = require('pg')); } catch (e) {}
let pool = null;
function getPool() {
  if (!process.env.DATABASE_URL || !Pool) return null;
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 3 });
  return pool;
}
function timingSafeEq(a, b) {
  const ba = Buffer.from(String(a || '')), bb = Buffer.from(String(b || ''));
  if (ba.length !== bb.length) { crypto.timingSafeEqual(ba, ba); return false; }
  return crypto.timingSafeEqual(ba, bb);
}
function isAdmin(req, body) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false; // fail-closed: no password set => no writes
  const given = (req && req.headers && (req.headers['x-admin-password'] || req.headers['X-Admin-Password'])) || (body && body.adminPassword) || '';
  return timingSafeEq(given, expected);
}
function integrationsStatus() {
  return {
    database: !!process.env.DATABASE_URL,
    persistence: process.env.DATABASE_URL ? 'Neon Postgres (bin_* tables)' : 'in-memory seed fallback (ephemeral)',
    adminPasswordSet: !!process.env.ADMIN_PASSWORD,
    marketData: 'CoinGecko free public API (server-side, 60s cache, seed-price fallback)',
    coingeckoKeySet: !!process.env.COINGECKO_API_KEY,
    trading: 'DEMO only — simulated fills, fictional balances, no real trading',
    demo: true
  };
}
const DISCLAIMER = 'DEMO — fictional crypto exchange for learning/portfolio only. Balances, orders, deposits and withdrawals are simulated. No real trading and no real money.';
function redact(obj) {
  const clone = JSON.parse(JSON.stringify(obj || {}));
  (function walk(o) {
    for (const k of Object.keys(o)) {
      if (/pass|token|secret|api_?key|authorization/i.test(k)) o[k] = '[redacted]';
      else if (o[k] && typeof o[k] === 'object') walk(o[k]);
    }
  })(clone);
  return clone;
}
function httpError(message, status) { return Object.assign(new Error(message), { status: status || 400 }); }
const round = (n, d) => { const f = Math.pow(10, d == null ? 8 : d); return Math.round((Number(n) || 0) * f) / f; };
function hashStr(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---- Coins / pairs (quote is always USDT, demo) ----
const COINS = [
  { base: 'BTC', name: 'Bitcoin', cgId: 'bitcoin', seedPrice: 97420, change24h: 2.41, marketCap: 1920000000000, volume24h: 48200000000, color: '#F7931A' },
  { base: 'ETH', name: 'Ethereum', cgId: 'ethereum', seedPrice: 3412.55, change24h: 3.18, marketCap: 410000000000, volume24h: 21400000000, color: '#627EEA' },
  { base: 'BNB', name: 'BNB', cgId: 'binancecoin', seedPrice: 692.4, change24h: 1.12, marketCap: 99800000000, volume24h: 2100000000, color: '#F0B90B' },
  { base: 'SOL', name: 'Solana', cgId: 'solana', seedPrice: 214.36, change24h: -1.84, marketCap: 104000000000, volume24h: 3900000000, color: '#9945FF' },
  { base: 'XRP', name: 'XRP', cgId: 'ripple', seedPrice: 2.31, change24h: 4.02, marketCap: 132000000000, volume24h: 5100000000, color: '#25A4E9' },
  { base: 'DOGE', name: 'Dogecoin', cgId: 'dogecoin', seedPrice: 0.3214, change24h: -2.67, marketCap: 47300000000, volume24h: 2800000000, color: '#C2A633' },
  { base: 'ADA', name: 'Cardano', cgId: 'cardano', seedPrice: 0.9842, change24h: 1.55, marketCap: 34600000000, volume24h: 890000000, color: '#0033AD' },
  { base: 'LINK', name: 'Chainlink', cgId: 'chainlink', seedPrice: 22.47, change24h: 5.21, marketCap: 14300000000, volume24h: 720000000, color: '#2A5ADA' },
  { base: 'AVAX', name: 'Avalanche', cgId: 'avalanche-2', seedPrice: 38.62, change24h: -0.94, marketCap: 15900000000, volume24h: 510000000, color: '#E84142' },
  { base: 'DOT', name: 'Polkadot', cgId: 'polkadot', seedPrice: 7.18, change24h: 0.63, marketCap: 10900000000, volume24h: 260000000, color: '#E6007A' },
  { base: 'LTC', name: 'Litecoin', cgId: 'litecoin', seedPrice: 104.85, change24h: 1.97, marketCap: 7900000000, volume24h: 610000000, color: '#345D9D' },
  { base: 'NEAR', name: 'NEAR Protocol', cgId: 'near', seedPrice: 5.24, change24h: -3.12, marketCap: 6400000000, volume24h: 310000000, color: '#00EC97' },
  { base: 'UNI', name: 'Uniswap', cgId: 'uniswap', seedPrice: 13.86, change24h: 2.88, marketCap: 8300000000, volume24h: 190000000, color: '#FF007A' },
  { base: 'ATOM', name: 'Cosmos', cgId: 'cosmos', seedPrice: 6.72, change24h: -0.41, marketCap: 2600000000, volume24h: 140000000, color: '#2E3148' },
  { base: 'XLM', name: 'Stellar', cgId: 'stellar', seedPrice: 0.4421, change24h: 6.34, marketCap: 13400000000, volume24h: 420000000, color: '#7D00FF' }
];
const ASSETS = ['USDT'].concat(COINS.map(c => c.base));
function coinBySymbol(symbol) {
  const s = String(symbol || '').toUpperCase().replace(/[^A-Z]/g, '');
  const base = s.endsWith('USDT') ? s.slice(0, -4) : s;
  return COINS.find(c => c.base === base) || null;
}
function symbolOf(coin) { return coin.base + 'USDT'; }

// ---- Site content (admin-editable, merged over defaults like other apps) ----
const DEFAULT_SITE = {
  siteName: 'Linn Binance', logoText: '◆ Linn Binance',
  demoLabel: 'DEMO — fictional exchange, no real trading',
  heroTitle: 'Trade crypto (demo) like a pro', heroSubtitle: 'Live public prices from CoinGecko, simulated orders and a fictional 100,000 USDT demo balance. No real money, ever.',
  announcement: 'DEMO MODE: all balances, orders, deposits and withdrawals are fictional. Nothing here is real trading.',
  promoBanners: [
    { id: 'p1', title: '100,000 USDT demo balance', text: 'Practice spot trading risk-free with fictional funds (demo).', image: '', active: true },
    { id: 'p2', title: '0.10% demo trading fee', text: 'Simulated maker/taker fee on every demo fill.', image: '', active: true }
  ],
  colors: { bg: '#0B0E11', panel: '#161A1E', accent: '#F0B90B', header: '#12161C', footer: '#12161C', button: '#F0B90B', up: '#0ECB81', down: '#F6465D', text: '#EAECEF', muted: '#848E9C' },
  font: 'system-ui',
  footerText: '© Linn Binance (DEMO) — fictional exchange software. ' + DISCLAIMER,
  disclaimer: DISCLAIMER,
  sections: { hero: true, ticker: true, markets: true, trade: true, orderbook: true, chart: true, wallet: true, watchlist: true, alerts: true, news: true, footer: true },
  featuredSymbols: ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT'],
  defaultSymbol: 'BTCUSDT',
  feeRate: 0.001, // 0.10% simulated fee
  demoStartingBalance: 100000
};
function mergeSite(stored) {
  if (!stored || typeof stored !== 'object') return JSON.parse(JSON.stringify(DEFAULT_SITE));
  const out = JSON.parse(JSON.stringify(DEFAULT_SITE));
  (function merge(dst, src) {
    for (const k of Object.keys(src)) {
      const v = src[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && dst[k] && typeof dst[k] === 'object' && !Array.isArray(dst[k])) merge(dst[k], v);
      else if (v !== undefined) dst[k] = v;
    }
  })(out, stored);
  out.disclaimer = DISCLAIMER; // demo labelling cannot be edited away
  if (!/demo/i.test(String(out.demoLabel || ''))) out.demoLabel = DEFAULT_SITE.demoLabel;
  return out;
}

// ---- Seed state (shared by Neon seed + in-memory fallback) ----
function seedState() {
  const now = Date.now();
  const iso = ms => new Date(ms).toISOString();
  return {
    site: mergeSite(null),
    wallet: [
      { asset: 'USDT', available: 98598.6, locked: 1401.4 }, // 1,401.40 locked by seed open ETH limit buy below
      { asset: 'BTC', available: 0.5, locked: 0 },
      { asset: 'ETH', available: 5, locked: 0 },
      { asset: 'BNB', available: 20, locked: 0 },
      { asset: 'SOL', available: 50, locked: 0 },
      { asset: 'XRP', available: 2000, locked: 0 },
      { asset: 'DOGE', available: 10000, locked: 0 },
      { asset: 'LINK', available: 200, locked: 0 }
    ],
    orders: [
      { id: 1, code: 'DEMO-SEED0001', symbol: 'BTCUSDT', base_asset: 'BTC', quote_asset: 'USDT', side: 'buy', type: 'market', price: 95120, amount: 0.1, filled: 0.1, total: 9512, fee: 9.51, status: 'filled', created_at: iso(now - 3 * 864e5), updated_at: iso(now - 3 * 864e5) },
      { id: 2, code: 'DEMO-SEED0002', symbol: 'ETHUSDT', base_asset: 'ETH', quote_asset: 'USDT', side: 'buy', type: 'limit', price: 2800, amount: 0.5, filled: 0, total: 1400, fee: 1.4, status: 'open', created_at: iso(now - 864e5), updated_at: iso(now - 864e5) },
      { id: 3, code: 'DEMO-SEED0003', symbol: 'SOLUSDT', base_asset: 'SOL', quote_asset: 'USDT', side: 'sell', type: 'limit', price: 260, amount: 10, filled: 0, total: 2600, fee: 2.6, status: 'cancelled', created_at: iso(now - 2 * 864e5), updated_at: iso(now - 2 * 864e5) }
    ],
    trades: [
      { id: 1, order_code: 'DEMO-SEED0001', symbol: 'BTCUSDT', side: 'buy', price: 95120, amount: 0.1, total: 9512, fee: 9.51, created_at: iso(now - 3 * 864e5) }
    ],
    transactions: [
      { id: 1, kind: 'deposit', asset: 'USDT', amount: 100000, address: 'DEMO wallet (fictional)', network: 'DEMO', status: 'completed (demo)', tx_hash: 'DEMO-' + 'a'.repeat(16), created_at: iso(now - 4 * 864e5) }
    ],
    watchlist: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'],
    alerts: [
      { id: 1, symbol: 'BTCUSDT', condition: 'above', target_price: 100000, active: true, note: 'DEMO alert: BTC above 100k', created_at: iso(now - 864e5) },
      { id: 2, symbol: 'ETHUSDT', condition: 'below', target_price: 3000, active: true, note: 'DEMO alert: ETH dip watch', created_at: iso(now - 432e5) }
    ],
    news: [
      { id: 1, title: 'DEMO: Bitcoin holds above key level as demo traders watch 100k', source: 'LinnEx Demo News (fictional)', summary: 'Fictional demo headline for layout purposes — not real news or financial advice.', url: '', tag: 'BTC', published_at: iso(now - 2 * 36e5) },
      { id: 2, title: 'DEMO: Ethereum upgrade chatter lifts demo sentiment', source: 'LinnEx Demo News (fictional)', summary: 'Fictional demo headline. Prices on this site are public market data; trading is simulated.', url: '', tag: 'ETH', published_at: iso(now - 5 * 36e5) },
      { id: 3, title: 'DEMO: How limit orders work — a beginner walkthrough', source: 'LinnEx Learn (demo)', summary: 'Place a demo limit buy below the market price and watch it sit in Open Orders until cancelled or filled.', url: '', tag: 'Learn', published_at: iso(now - 9 * 36e5) },
      { id: 4, title: 'DEMO: Solana network activity in focus this week', source: 'LinnEx Demo News (fictional)', summary: 'Fictional demo headline for layout purposes — not real news or financial advice.', url: '', tag: 'SOL', published_at: iso(now - 26 * 36e5) },
      { id: 5, title: 'DEMO: Risk management basics for new demo traders', source: 'LinnEx Learn (demo)', summary: 'Position sizing, stop levels and why demo practice comes before any real money.', url: '', tag: 'Learn', published_at: iso(now - 50 * 36e5) },
      { id: 6, title: 'DEMO: Weekly market wrap — majors mixed in fictional recap', source: 'LinnEx Demo News (fictional)', summary: 'Fictional demo recap. This exchange never executes real trades.', url: '', tag: 'Markets', published_at: iso(now - 74 * 36e5) }
    ],
    logs: [],
    seq: { order: 4, trade: 2, transaction: 2, alert: 3, news: 7, log: 1 }
  };
}
let mem = seedState();

// ---- Neon schema + seed ----
let ensurePromise = null;
async function ensureDb(db) {
  if (!db) return;
  if (!ensurePromise) {
    ensurePromise = (async () => {
      await db.query(`CREATE TABLE IF NOT EXISTS bin_site_content(id INT PRIMARY KEY,content JSONB,updated_at TIMESTAMPTZ DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS bin_wallet(asset TEXT PRIMARY KEY,available NUMERIC DEFAULT 0,locked NUMERIC DEFAULT 0,updated_at TIMESTAMPTZ DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS bin_orders(id SERIAL PRIMARY KEY,code TEXT UNIQUE,symbol TEXT,base_asset TEXT,quote_asset TEXT DEFAULT 'USDT',side TEXT,type TEXT,price NUMERIC,amount NUMERIC,filled NUMERIC DEFAULT 0,total NUMERIC,fee NUMERIC DEFAULT 0,status TEXT DEFAULT 'open',created_at TIMESTAMPTZ DEFAULT now(),updated_at TIMESTAMPTZ DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS bin_trades(id SERIAL PRIMARY KEY,order_code TEXT,symbol TEXT,side TEXT,price NUMERIC,amount NUMERIC,total NUMERIC,fee NUMERIC DEFAULT 0,created_at TIMESTAMPTZ DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS bin_transactions(id SERIAL PRIMARY KEY,kind TEXT,asset TEXT,amount NUMERIC,address TEXT,network TEXT,status TEXT,tx_hash TEXT,created_at TIMESTAMPTZ DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS bin_watchlist(symbol TEXT PRIMARY KEY,created_at TIMESTAMPTZ DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS bin_alerts(id SERIAL PRIMARY KEY,symbol TEXT,condition TEXT,target_price NUMERIC,active BOOLEAN DEFAULT true,note TEXT,created_at TIMESTAMPTZ DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS bin_news(id SERIAL PRIMARY KEY,title TEXT,source TEXT,summary TEXT,url TEXT,tag TEXT,published_at TIMESTAMPTZ DEFAULT now())`);
      await db.query(`CREATE TABLE IF NOT EXISTS bin_api_logs(id SERIAL PRIMARY KEY,method TEXT,path TEXT,action TEXT,status INT,detail TEXT,created_at TIMESTAMPTZ DEFAULT now())`);
      await seedDb(db);
    })().catch(e => { ensurePromise = null; throw e; });
  }
  return ensurePromise;
}
async function seedDb(db) {
  const s = seedState();
  const c = await db.query('SELECT count(*)::int AS n FROM bin_wallet');
  if (c.rows[0].n === 0) {
    for (const w of s.wallet) await db.query('INSERT INTO bin_wallet(asset,available,locked) VALUES($1,$2,$3)', [w.asset, w.available, w.locked]);
    for (const o of s.orders) await db.query('INSERT INTO bin_orders(code,symbol,base_asset,quote_asset,side,type,price,amount,filled,total,fee,status,created_at,updated_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)',
      [o.code, o.symbol, o.base_asset, o.quote_asset, o.side, o.type, o.price, o.amount, o.filled, o.total, o.fee, o.status, o.created_at, o.updated_at]);
    for (const t of s.trades) await db.query('INSERT INTO bin_trades(order_code,symbol,side,price,amount,total,fee,created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',
      [t.order_code, t.symbol, t.side, t.price, t.amount, t.total, t.fee, t.created_at]);
    for (const t of s.transactions) await db.query('INSERT INTO bin_transactions(kind,asset,amount,address,network,status,tx_hash,created_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',
      [t.kind, t.asset, t.amount, t.address, t.network, t.status, t.tx_hash, t.created_at]);
    for (const sym of s.watchlist) await db.query('INSERT INTO bin_watchlist(symbol) VALUES($1) ON CONFLICT DO NOTHING', [sym]);
    for (const a of s.alerts) await db.query('INSERT INTO bin_alerts(symbol,condition,target_price,active,note,created_at) VALUES($1,$2,$3,$4,$5,$6)',
      [a.symbol, a.condition, a.target_price, a.active, a.note, a.created_at]);
    for (const n of s.news) await db.query('INSERT INTO bin_news(title,source,summary,url,tag,published_at) VALUES($1,$2,$3,$4,$5,$6)',
      [n.title, n.source, n.summary, n.url, n.tag, n.published_at]);
  }
  const sc = await db.query('SELECT content FROM bin_site_content WHERE id=1');
  if (!sc.rows.length) await db.query('INSERT INTO bin_site_content(id,content) VALUES(1,$1)', [JSON.stringify(DEFAULT_SITE)]);
}
async function resetSeed(db) {
  if (!db) { mem = seedState(); return { persistence: 'memory' }; }
  await ensureDb(db);
  await db.query('TRUNCATE bin_trades,bin_orders,bin_transactions,bin_alerts,bin_watchlist,bin_wallet,bin_news,bin_site_content,bin_api_logs RESTART IDENTITY CASCADE');
  await seedDb(db);
  return { persistence: 'database' };
}
async function logApi(db, method, path, action, status, detail) {
  const row = { method, path, action, status, detail: String(detail || '').slice(0, 500), created_at: new Date().toISOString() };
  if (!db) { mem.logs.unshift({ id: mem.seq.log++, ...row }); mem.logs = mem.logs.slice(0, 200); return; }
  try { await db.query('INSERT INTO bin_api_logs(method,path,action,status,detail) VALUES($1,$2,$3,$4,$5)', [method, path, action, status, row.detail]); } catch (e) {}
}
async function getApiLogs(db, limit) {
  const n = Math.min(200, Math.max(1, parseInt(limit, 10) || 100));
  if (!db) return mem.logs.slice(0, n);
  await ensureDb(db);
  return (await db.query('SELECT * FROM bin_api_logs ORDER BY created_at DESC,id DESC LIMIT $1', [n])).rows;
}
async function getSite(db) {
  if (!db) return mergeSite(mem.site);
  await ensureDb(db);
  const r = await db.query('SELECT content FROM bin_site_content WHERE id=1');
  return mergeSite(r.rows[0] && r.rows[0].content);
}
async function updateSite(db, site) {
  const merged = mergeSite(site || {});
  if (!db) { mem.site = merged; return merged; }
  await ensureDb(db);
  await db.query('INSERT INTO bin_site_content(id,content,updated_at) VALUES(1,$1,now()) ON CONFLICT(id) DO UPDATE SET content=$1,updated_at=now()', [JSON.stringify(merged)]);
  return merged;
}

// ---- Market data: CoinGecko free public API, cached, seed fallback ----
function seedSparkline(coin) {
  const r = rng(hashStr(coin.base)); const pts = []; let p = coin.seedPrice / (1 + coin.change24h / 100);
  for (let i = 0; i < 24; i++) { p *= 1 + (r() - 0.47) * 0.008; pts.push(round(p, 6)); }
  pts.push(coin.seedPrice); return pts;
}
function seedMarkets() {
  return COINS.map((c, i) => ({
    symbol: symbolOf(c), pair: c.base + '/USDT', base: c.base, quote: 'USDT', name: c.name,
    price: c.seedPrice, change1h: round(c.change24h / 6, 2), change24h: c.change24h, change7d: round(c.change24h * 1.8, 2),
    high24h: round(c.seedPrice * 1.03, 6), low24h: round(c.seedPrice * 0.97, 6),
    volume24h: c.volume24h, marketCap: c.marketCap, rank: i + 1, color: c.color, image: null,
    sparkline: seedSparkline(c), source: 'seed (demo fallback)'
  }));
}
let marketsCache = null; // {at, data}
async function getMarkets(opts) {
  opts = opts || {};
  if (!opts.force && marketsCache && Date.now() - marketsCache.at < 60 * 1000)
    return { ...marketsCache.data, cached: true };
  try {
    const ids = COINS.map(c => c.cgId).join(',');
    const url = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=' + encodeURIComponent(ids) +
      '&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=1h,24h,7d';
    const headers = { accept: 'application/json', 'user-agent': 'LinnBinanceDemo/1.0 (demo exchange)' };
    if (process.env.COINGECKO_API_KEY) headers['x-cg-demo-api-key'] = process.env.COINGECKO_API_KEY;
    const fetchImpl = opts.fetchImpl || fetch;
    const r = await fetchImpl(url, { headers, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error('CoinGecko HTTP ' + r.status);
    const j = await r.json();
    if (!Array.isArray(j) || !j.length) throw new Error('CoinGecko returned no markets');
    const byId = {}; j.forEach(row => { byId[row.id] = row; });
    const markets = COINS.map((c, i) => {
      const row = byId[c.cgId];
      if (!row || !(Number(row.current_price) > 0)) return seedMarkets()[i];
      const spark = row.sparkline_in_7d && Array.isArray(row.sparkline_in_7d.price)
        ? row.sparkline_in_7d.price.filter((_, k) => k % 7 === 0).slice(-25).map(p => round(p, 6)) : seedSparkline(c);
      return {
        symbol: symbolOf(c), pair: c.base + '/USDT', base: c.base, quote: 'USDT', name: row.name || c.name,
        price: Number(row.current_price),
        change1h: round(row.price_change_percentage_1h_in_currency, 2),
        change24h: round(row.price_change_percentage_24h_in_currency != null ? row.price_change_percentage_24h_in_currency : row.price_change_percentage_24h, 2),
        change7d: round(row.price_change_percentage_7d_in_currency, 2),
        high24h: Number(row.high_24h) || round(Number(row.current_price) * 1.03, 6),
        low24h: Number(row.low_24h) || round(Number(row.current_price) * 0.97, 6),
        volume24h: Number(row.total_volume) || c.volume24h,
        marketCap: Number(row.market_cap) || c.marketCap,
        rank: row.market_cap_rank || i + 1, color: c.color, image: row.image || null,
        sparkline: spark, source: 'CoinGecko (live public prices)'
      };
    });
    const data = { markets, source: 'CoinGecko free public API (live prices; trading is DEMO)', fetchedAt: new Date().toISOString(), cached: false, demo: true, disclaimer: DISCLAIMER };
    marketsCache = { at: Date.now(), data };
    return data;
  } catch (e) {
    if (marketsCache) return { ...marketsCache.data, cached: true, stale: true, note: 'CoinGecko unreachable (' + e.message + ') — serving last cached prices.' };
    return { markets: seedMarkets(), source: 'Seed prices (demo fallback — CoinGecko unreachable: ' + e.message + ')', fetchedAt: new Date().toISOString(), cached: false, demo: true, disclaimer: DISCLAIMER };
  }
}
function priceOf(markets, base) {
  if (base === 'USDT') return 1;
  const m = (markets || []).find(x => x.base === base);
  if (m) return Number(m.price);
  const c = COINS.find(x => x.base === base);
  return c ? c.seedPrice : 0;
}
function getOrderbook(symbol, markets, depth) {
  const coin = coinBySymbol(symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + symbol, 404);
  const mid = priceOf(markets, coin.base);
  const n = Math.min(50, Math.max(5, parseInt(depth, 10) || 20));
  const r = rng(hashStr(coin.base + Math.floor(Date.now() / 15000))); // refreshes ~every 15s, stable within window
  const tick = mid * 0.0002;
  const side = dir => {
    const rows = []; let cum = 0;
    for (let i = 1; i <= n; i++) {
      const price = round(mid + dir * tick * i * (0.6 + r()), 6);
      const amount = round((0.02 + r() * 2.4) * (1000 / Math.max(mid, 1)) * (coin.base === 'BTC' ? 8 : 1) + r() * 0.5, 6);
      cum = round(cum + amount, 6);
      rows.push({ price, amount, total: round(price * amount, 2), cumulative: cum });
    }
    return rows;
  };
  const bids = side(-1), asks = side(1);
  return {
    symbol: symbolOf(coin), pair: coin.base + '/USDT', midPrice: mid, demo: true,
    note: 'DEMO order book — simulated depth around the market price, not a real exchange book.',
    spread: round(asks[0].price - bids[0].price, 6),
    spreadPercent: mid ? round((asks[0].price - bids[0].price) / mid * 100, 4) : 0,
    bids, asks, updatedAt: new Date().toISOString()
  };
}
const INTERVALS = { '1m': 1, '5m': 5, '15m': 15, '30m': 30, '1h': 60, '4h': 240, '1d': 1440, '1w': 10080 };
const klinesCache = new Map();
async function getKlines(symbol, interval, limit, markets, opts) {
  opts = opts || {};
  const coin = coinBySymbol(symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + symbol, 404);
  interval = INTERVALS[interval] ? interval : '1h';
  const n = Math.min(500, Math.max(10, parseInt(limit, 10) || 100));
  const key = coin.base + ':' + interval + ':' + n;
  const hit = klinesCache.get(key);
  if (!opts.force && hit && Date.now() - hit.at < 60 * 1000) return { ...hit.data, cached: true };
  const days = interval === '1d' || interval === '1w' ? 365 : (interval === '4h' ? 30 : (interval === '1h' ? 14 : 1));
  try {
    const headers = { accept: 'application/json', 'user-agent': 'LinnBinanceDemo/1.0 (demo exchange)' };
    if (process.env.COINGECKO_API_KEY) headers['x-cg-demo-api-key'] = process.env.COINGECKO_API_KEY;
    const fetchImpl = opts.fetchImpl || fetch;
    const r = await fetchImpl('https://api.coingecko.com/api/v3/coins/' + coin.cgId + '/ohlc?vs_currency=usd&days=' + days,
      { headers, signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new Error('CoinGecko HTTP ' + r.status);
    const j = await r.json();
    if (!Array.isArray(j) || j.length < 5) throw new Error('CoinGecko returned no candles');
    const candles = j.slice(-n).map(k => ({
      time: Math.floor(k[0] / 1000), open: Number(k[1]), high: Number(k[2]), low: Number(k[3]), close: Number(k[4]),
      volume: null
    }));
    const data = { symbol: symbolOf(coin), pair: coin.base + '/USDT', interval, candles, source: 'CoinGecko OHLC (live public prices; trading is DEMO)', cached: false, demo: true };
    klinesCache.set(key, { at: Date.now(), data });
    return data;
  } catch (e) {
    // Deterministic synthetic candles walking to the current price (labelled demo).
    const mid = priceOf(markets, coin.base);
    const stepMs = INTERVALS[interval] * 60 * 1000;
    const r = rng(hashStr(coin.base + interval));
    let p = mid * (1 - (r() - 0.5) * 0.08);
    const candles = [];
    const start = Math.floor(Date.now() / stepMs) * stepMs - (n - 1) * stepMs;
    for (let i = 0; i < n; i++) {
      const open = p;
      const drift = (mid - p) / Math.max(1, n - i) * 0.6;
      const close = i === n - 1 ? mid : Math.max(open * 0.5, open + drift + open * (r() - 0.5) * 0.006);
      const high = Math.max(open, close) * (1 + r() * 0.002);
      const low = Math.min(open, close) * (1 - r() * 0.002);
      candles.push({ time: Math.floor((start + i * stepMs) / 1000), open: round(open, 6), high: round(high, 6), low: round(low, 6), close: round(close, 6), volume: round(100 + r() * 900, 2) });
      p = close;
    }
    return { symbol: symbolOf(coin), pair: coin.base + '/USDT', interval, candles, source: 'Synthetic demo candles (CoinGecko unreachable: ' + e.message + ')', cached: false, demo: true };
  }
}

// ---- Wallet / orders / trades (DB or memory, same shapes) ----
const numRow = (row, fields) => { const o = { ...row }; fields.forEach(f => { if (o[f] != null) o[f] = Number(o[f]); }); return o; };
const orderOut = o => numRow(o, ['price', 'amount', 'filled', 'total', 'fee']);
const tradeOut = t => numRow(t, ['price', 'amount', 'total', 'fee']);
const txOut = t => numRow(t, ['amount']);
const alertOut = (a, markets) => {
  const o = numRow(a, ['target_price']);
  const coin = coinBySymbol(o.symbol);
  o.currentPrice = coin ? priceOf(markets, coin.base) : null;
  o.triggered = !!(o.active && o.currentPrice != null &&
    ((o.condition === 'above' && o.currentPrice >= o.target_price) || (o.condition === 'below' && o.currentPrice <= o.target_price)));
  return o;
};
async function walletRows(db) {
  if (!db) return mem.wallet.map(w => ({ ...w }));
  await ensureDb(db);
  return (await db.query('SELECT asset,available,locked FROM bin_wallet ORDER BY CASE WHEN asset=$1 THEN 0 ELSE 1 END,asset', ['USDT'])).rows
    .map(w => numRow(w, ['available', 'locked']));
}
async function setWallet(db, asset, available, locked) {
  available = round(Math.max(0, available)); locked = round(Math.max(0, locked));
  if (!db) {
    let w = mem.wallet.find(x => x.asset === asset);
    if (!w) { w = { asset, available: 0, locked: 0 }; mem.wallet.push(w); }
    w.available = available; w.locked = locked; return { ...w };
  }
  await ensureDb(db);
  const r = await db.query(`INSERT INTO bin_wallet(asset,available,locked,updated_at) VALUES($1,$2,$3,now())
    ON CONFLICT(asset) DO UPDATE SET available=$2,locked=$3,updated_at=now() RETURNING asset,available,locked`, [asset, available, locked]);
  return numRow(r.rows[0], ['available', 'locked']);
}
async function getWallet(db, markets) {
  const rows = await walletRows(db);
  const assets = ASSETS.map(asset => {
    const w = rows.find(x => x.asset === asset) || { asset, available: 0, locked: 0 };
    const price = priceOf(markets, asset);
    const total = round(w.available + w.locked);
    return { asset, available: w.available, locked: w.locked, total, priceUsd: price, valueUsd: round(total * price, 2), availableUsd: round(w.available * price, 2) };
  }).filter(a => a.total > 0 || a.asset === 'USDT');
  return {
    demo: true, note: 'DEMO wallet — fictional balances only.',
    assets,
    totalUsd: round(assets.reduce((s, a) => s + a.valueUsd, 0), 2),
    availableUsd: round(assets.reduce((s, a) => s + a.availableUsd, 0), 2),
    lockedUsd: round(assets.reduce((s, a) => s + a.locked * a.priceUsd, 0), 2)
  };
}
async function listOrders(db, filters) {
  filters = filters || {};
  let rows;
  if (!db) rows = mem.orders.map(o => ({ ...o }));
  else { await ensureDb(db); rows = (await db.query('SELECT * FROM bin_orders ORDER BY created_at DESC,id DESC LIMIT 500')).rows.map(orderOut); }
  if (filters.status) rows = rows.filter(o => o.status === filters.status);
  if (filters.symbol) { const c = coinBySymbol(filters.symbol); if (c) rows = rows.filter(o => o.symbol === symbolOf(c)); }
  if (filters.side) rows = rows.filter(o => o.side === filters.side);
  return rows.slice(0, Math.min(500, Math.max(1, parseInt(filters.limit, 10) || 100)));
}
async function findOrder(db, idOrCode) {
  const all = await listOrders(db, { limit: 500 });
  return all.find(o => String(o.id) === String(idOrCode) || o.code === String(idOrCode)) || null;
}
async function saveOrder(db, o) {
  if (!db) {
    const i = mem.orders.findIndex(x => x.code === o.code);
    if (i >= 0) mem.orders[i] = { ...o }; else mem.orders.unshift({ ...o });
    return { ...o };
  }
  await ensureDb(db);
  const r = await db.query(`INSERT INTO bin_orders(code,symbol,base_asset,quote_asset,side,type,price,amount,filled,total,fee,status,updated_at)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,now())
    ON CONFLICT(code) DO UPDATE SET price=$7,amount=$8,filled=$9,total=$10,fee=$11,status=$12,updated_at=now() RETURNING *`,
    [o.code, o.symbol, o.base_asset, o.quote_asset, o.side, o.type, o.price, o.amount, o.filled, o.total, o.fee, o.status]);
  return orderOut(r.rows[0]);
}
async function addTrade(db, t) {
  if (!db) { const row = { id: mem.seq.trade++, created_at: new Date().toISOString(), ...t }; mem.trades.unshift(row); return row; }
  await ensureDb(db);
  const r = await db.query('INSERT INTO bin_trades(order_code,symbol,side,price,amount,total,fee) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [t.order_code, t.symbol, t.side, t.price, t.amount, t.total, t.fee]);
  return tradeOut(r.rows[0]);
}
async function listTrades(db, filters) {
  filters = filters || {};
  let rows;
  if (!db) rows = mem.trades.map(t => ({ ...t }));
  else { await ensureDb(db); rows = (await db.query('SELECT * FROM bin_trades ORDER BY created_at DESC,id DESC LIMIT 500')).rows.map(tradeOut); }
  if (filters.symbol) { const c = coinBySymbol(filters.symbol); if (c) rows = rows.filter(t => t.symbol === symbolOf(c)); }
  return rows.slice(0, Math.min(500, Math.max(1, parseInt(filters.limit, 10) || 100)));
}
async function listTransactions(db, limit) {
  const n = Math.min(500, Math.max(1, parseInt(limit, 10) || 100));
  if (!db) return mem.transactions.slice(0, n).map(t => ({ ...t }));
  await ensureDb(db);
  return (await db.query('SELECT * FROM bin_transactions ORDER BY created_at DESC,id DESC LIMIT $1', [n])).rows.map(txOut);
}
async function addTransaction(db, t) {
  const row = { status: 'completed (demo)', tx_hash: 'DEMO-' + crypto.randomBytes(8).toString('hex'), network: t.network || 'DEMO', ...t };
  if (!db) { const r = { id: mem.seq.transaction++, created_at: new Date().toISOString(), ...row }; mem.transactions.unshift(r); return r; }
  await ensureDb(db);
  const r = await db.query('INSERT INTO bin_transactions(kind,asset,amount,address,network,status,tx_hash) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [row.kind, row.asset, row.amount, row.address, row.network, row.status, row.tx_hash]);
  return txOut(r.rows[0]);
}
/* Simulated matching: market orders and crossing limit orders fill instantly
   against the demo wallet; other limit orders lock funds until cancel/update.
   Buy lock = total + fee (USDT). Sell lock = amount (base asset). */
async function placeOrder(db, input, markets, site) {
  const coin = coinBySymbol(input.symbol || input.pair || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + (input.symbol || ''), 404);
  const side = String(input.side || '').toLowerCase();
  if (!['buy', 'sell'].includes(side)) throw httpError('side must be buy or sell');
  const type = String(input.type || 'market').toLowerCase().replace('-', '_');
  if (!['market', 'limit', 'stop_limit'].includes(type)) throw httpError('type must be market, limit or stop_limit');
  const marketPrice = priceOf(markets, coin.base);
  let price = type === 'market' ? marketPrice : Number(input.price);
  if (!(price > 0)) throw httpError('A positive price is required for limit orders');
  let amount = Number(input.amount);
  if (!(amount > 0) && Number(input.total) > 0) amount = Number(input.total) / price; // allow quote-amount entry
  if (!(amount > 0) || amount > 1e9) throw httpError('A positive amount is required');
  amount = round(amount); price = round(price, 6);
  const total = round(price * amount, 2);
  if (total < 1) throw httpError('Demo minimum order total is 1 USDT');
  const feeRate = site && Number(site.feeRate) >= 0 ? Number(site.feeRate) : DEFAULT_SITE.feeRate;
  const fee = round(total * feeRate, 2);
  const crosses = type === 'market' || (side === 'buy' ? price >= marketPrice : price <= marketPrice);
  const rows = await walletRows(db);
  const bal = a => rows.find(x => x.asset === a) || { asset: a, available: 0, locked: 0 };
  const usdt = bal('USDT'), base = bal(coin.base);
  if (side === 'buy' && usdt.available < total + fee)
    throw httpError('Insufficient demo USDT: need ' + round(total + fee, 2) + ', available ' + round(usdt.available, 2), 409);
  if (side === 'sell' && base.available < amount)
    throw httpError('Insufficient demo ' + coin.base + ': need ' + amount + ', available ' + round(base.available), 409);
  const order = {
    id: db ? undefined : mem.seq.order++,
    code: 'DEMO-' + crypto.randomBytes(4).toString('hex').toUpperCase(),
    symbol: symbolOf(coin), base_asset: coin.base, quote_asset: 'USDT', side, type,
    price, amount, filled: 0, total, fee, status: 'open',
    created_at: new Date().toISOString(), updated_at: new Date().toISOString()
  };
  let trade = null;
  if (crosses) {
    if (side === 'buy') {
      await setWallet(db, 'USDT', usdt.available - total - fee, usdt.locked);
      await setWallet(db, coin.base, base.available + amount, base.locked);
    } else {
      await setWallet(db, coin.base, base.available - amount, base.locked);
      await setWallet(db, 'USDT', usdt.available + total - fee, usdt.locked);
    }
    order.filled = amount; order.status = 'filled';
    trade = await addTrade(db, { order_code: order.code, symbol: order.symbol, side, price, amount, total, fee });
  } else if (side === 'buy') {
    await setWallet(db, 'USDT', usdt.available - total - fee, usdt.locked + total + fee);
  } else {
    await setWallet(db, coin.base, base.available - amount, base.locked + amount);
  }
  const saved = await saveOrder(db, order);
  return { order: saved, trade, demo: true, note: crosses ? 'DEMO order filled instantly (simulated).' : 'DEMO limit order open; funds locked in demo wallet.' };
}
async function unlockOrder(db, order) {
  if (order.status !== 'open') return;
  const rows = await walletRows(db);
  const bal = a => rows.find(x => x.asset === a) || { asset: a, available: 0, locked: 0 };
  if (order.side === 'buy') {
    const u = bal('USDT'); const lock = round(order.total + order.fee, 2);
    await setWallet(db, 'USDT', u.available + lock, Math.max(0, u.locked - lock));
  } else {
    const b = bal(order.base_asset);
    await setWallet(db, order.base_asset, b.available + order.amount, Math.max(0, b.locked - order.amount));
  }
}
async function cancelOrder(db, idOrCode) {
  const order = await findOrder(db, idOrCode);
  if (!order) throw httpError('Order not found', 404);
  if (order.status !== 'open') throw httpError('Only open orders can be cancelled (status: ' + order.status + ')', 409);
  await unlockOrder(db, order);
  order.status = 'cancelled'; order.updated_at = new Date().toISOString();
  return { order: await saveOrder(db, order), demo: true, note: 'DEMO order cancelled; locked funds returned.' };
}
async function updateOrder(db, idOrCode, input, markets, site) {
  const order = await findOrder(db, idOrCode);
  if (!order) throw httpError('Order not found', 404);
  if (order.status !== 'open') throw httpError('Only open orders can be edited (status: ' + order.status + ')', 409);
  await unlockOrder(db, order); // release old lock, then re-place with new terms
  try {
    const placed = await placeOrder(db, {
      symbol: order.symbol, side: order.side, type: 'limit',
      price: input.price != null ? input.price : order.price,
      amount: input.amount != null ? input.amount : order.amount
    }, markets, site);
    order.status = 'cancelled'; order.updated_at = new Date().toISOString();
    await saveOrder(db, order);
    return { order: placed.order, replacedOrder: order.code, trade: placed.trade, demo: true, note: 'DEMO order updated (old order cancelled, new order placed).' };
  } catch (e) {
    // Re-lock the original order so a failed edit changes nothing.
    const rows = await walletRows(db);
    const bal = a => rows.find(x => x.asset === a) || { asset: a, available: 0, locked: 0 };
    if (order.side === 'buy') { const u = bal('USDT'); const lock = round(order.total + order.fee, 2); await setWallet(db, 'USDT', u.available - lock, u.locked + lock); }
    else { const b = bal(order.base_asset); await setWallet(db, order.base_asset, b.available - order.amount, b.locked + order.amount); }
    throw e;
  }
}
async function deleteOrder(db, idOrCode) {
  const order = await findOrder(db, idOrCode);
  if (!order) throw httpError('Order not found', 404);
  if (order.status === 'open') await unlockOrder(db, order);
  if (!db) mem.orders = mem.orders.filter(o => o.code !== order.code);
  else { await ensureDb(db); await db.query('DELETE FROM bin_orders WHERE code=$1', [order.code]); }
  return { deleted: order.code, demo: true };
}
async function deposit(db, input) {
  const asset = String(input.asset || 'USDT').toUpperCase();
  if (!ASSETS.includes(asset)) throw httpError('Unknown asset: ' + asset + ' (supported: ' + ASSETS.join(', ') + ')');
  const amount = round(Number(input.amount));
  if (!(amount > 0) || amount > 1e12) throw httpError('A positive deposit amount is required');
  const rows = await walletRows(db);
  const w = rows.find(x => x.asset === asset) || { available: 0, locked: 0 };
  await setWallet(db, asset, w.available + amount, w.locked);
  const tx = await addTransaction(db, { kind: 'deposit', asset, amount, address: String(input.address || 'DEMO deposit address (fictional)').slice(0, 200), network: String(input.network || 'DEMO').slice(0, 40) });
  return { transaction: tx, demo: true, note: 'DEMO deposit credited instantly. No real funds moved.' };
}
async function withdraw(db, input) {
  const asset = String(input.asset || 'USDT').toUpperCase();
  if (!ASSETS.includes(asset)) throw httpError('Unknown asset: ' + asset + ' (supported: ' + ASSETS.join(', ') + ')');
  const amount = round(Number(input.amount));
  if (!(amount > 0)) throw httpError('A positive withdrawal amount is required');
  const address = String(input.address || '').trim();
  if (address.length < 6) throw httpError('A destination address is required (demo — use any fictional address)');
  const rows = await walletRows(db);
  const w = rows.find(x => x.asset === asset) || { available: 0, locked: 0 };
  if (w.available < amount) throw httpError('Insufficient demo ' + asset + ': available ' + round(w.available), 409);
  await setWallet(db, asset, w.available - amount, w.locked);
  const tx = await addTransaction(db, { kind: 'withdraw', asset, amount, address: address.slice(0, 200), network: String(input.network || 'DEMO').slice(0, 40) });
  return { transaction: tx, demo: true, note: 'DEMO withdrawal recorded. No real funds moved.' };
}
// ---- Watchlist / alerts / news ----
async function listWatchlist(db) {
  if (!db) return mem.watchlist.slice();
  await ensureDb(db);
  return (await db.query('SELECT symbol FROM bin_watchlist ORDER BY created_at,symbol')).rows.map(r => r.symbol);
}
async function watchlistAction(db, action, symbol) {
  const coin = coinBySymbol(symbol);
  if (!coin) throw httpError('Unknown symbol: ' + symbol, 404);
  const sym = symbolOf(coin);
  const current = await listWatchlist(db);
  let next = current.slice();
  if (action === 'add' && !next.includes(sym)) next.push(sym);
  if (action === 'remove') next = next.filter(s => s !== sym);
  if (action === 'toggle') next = next.includes(sym) ? next.filter(s => s !== sym) : next.concat(sym);
  if (!db) mem.watchlist = next;
  else {
    await ensureDb(db);
    if (next.includes(sym) && !current.includes(sym)) await db.query('INSERT INTO bin_watchlist(symbol) VALUES($1) ON CONFLICT DO NOTHING', [sym]);
    if (!next.includes(sym) && current.includes(sym)) await db.query('DELETE FROM bin_watchlist WHERE symbol=$1', [sym]);
  }
  return { watchlist: next, symbol: sym, watching: next.includes(sym), demo: true };
}
async function listAlerts(db, markets) {
  let rows;
  if (!db) rows = mem.alerts.map(a => ({ ...a }));
  else { await ensureDb(db); rows = (await db.query('SELECT * FROM bin_alerts ORDER BY created_at DESC,id DESC LIMIT 200')).rows; }
  return rows.map(a => alertOut(a, markets));
}
async function createAlert(db, input, markets) {
  const coin = coinBySymbol(input.symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + input.symbol, 404);
  const condition = String(input.condition || 'above').toLowerCase();
  if (!['above', 'below'].includes(condition)) throw httpError('condition must be above or below');
  const target = Number(input.targetPrice != null ? input.targetPrice : input.target_price);
  if (!(target > 0)) throw httpError('A positive targetPrice is required');
  const row = { symbol: symbolOf(coin), condition, target_price: target, active: input.active !== false, note: String(input.note || '').slice(0, 200) };
  let saved;
  if (!db) { saved = { id: mem.seq.alert++, created_at: new Date().toISOString(), ...row }; mem.alerts.unshift(saved); }
  else {
    await ensureDb(db);
    saved = (await db.query('INSERT INTO bin_alerts(symbol,condition,target_price,active,note) VALUES($1,$2,$3,$4,$5) RETURNING *',
      [row.symbol, row.condition, row.target_price, row.active, row.note])).rows[0];
  }
  return { alert: alertOut(saved, markets), demo: true };
}
async function updateAlert(db, id, input, markets) {
  const alerts = await listAlerts(db, markets);
  const existing = alerts.find(a => String(a.id) === String(id));
  if (!existing) throw httpError('Alert not found', 404);
  const next = {
    symbol: input.symbol ? symbolOf(coinBySymbol(input.symbol) || (() => { throw httpError('Unknown symbol: ' + input.symbol, 404); })()) : existing.symbol,
    condition: input.condition ? String(input.condition).toLowerCase() : existing.condition,
    target_price: input.targetPrice != null ? Number(input.targetPrice) : (input.target_price != null ? Number(input.target_price) : existing.target_price),
    active: input.active != null ? !!input.active : (input.toggle ? !existing.active : existing.active),
    note: input.note != null ? String(input.note).slice(0, 200) : existing.note
  };
  if (!['above', 'below'].includes(next.condition) || !(next.target_price > 0)) throw httpError('Invalid alert condition or targetPrice');
  let saved;
  if (!db) { const i = mem.alerts.findIndex(a => String(a.id) === String(id)); mem.alerts[i] = { ...mem.alerts[i], ...next }; saved = mem.alerts[i]; }
  else {
    await ensureDb(db);
    saved = (await db.query('UPDATE bin_alerts SET symbol=$1,condition=$2,target_price=$3,active=$4,note=$5 WHERE id=$6 RETURNING *',
      [next.symbol, next.condition, next.target_price, next.active, next.note, parseInt(id, 10)])).rows[0];
  }
  return { alert: alertOut(saved, markets), demo: true };
}
async function deleteAlert(db, id) {
  const alerts = await listAlerts(db, []);
  if (!alerts.some(a => String(a.id) === String(id))) throw httpError('Alert not found', 404);
  if (!db) mem.alerts = mem.alerts.filter(a => String(a.id) !== String(id));
  else { await ensureDb(db); await db.query('DELETE FROM bin_alerts WHERE id=$1', [parseInt(id, 10)]); }
  return { deleted: id, demo: true };
}
async function listNews(db, limit) {
  const n = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  if (!db) return mem.news.slice(0, n).map(x => ({ ...x }));
  await ensureDb(db);
  return (await db.query('SELECT * FROM bin_news ORDER BY published_at DESC,id DESC LIMIT $1', [n])).rows;
}
async function bootstrap(db) {
  const site = await getSite(db);
  const marketData = await getMarkets();
  const markets = marketData.markets;
  const [wallet, orders, trades, transactions, watchlist, alerts, news] = await Promise.all([
    getWallet(db, markets), listOrders(db, { limit: 100 }), listTrades(db, { limit: 50 }),
    listTransactions(db, 50), listWatchlist(db), listAlerts(db, markets), listNews(db, 20)
  ]);
  const defaultSymbol = site.defaultSymbol || 'BTCUSDT';
  const [orderbook, klines] = await Promise.all([
    Promise.resolve(getOrderbook(defaultSymbol, markets, 20)),
    getKlines(defaultSymbol, '1h', 100, markets)
  ]);
  const openOrders = orders.filter(o => o.status === 'open');
  return {
    ok: true, demo: true, disclaimer: DISCLAIMER, site, integrations: integrationsStatus(),
    markets, marketsSource: marketData.source, marketsCached: !!marketData.cached, marketsFetchedAt: marketData.fetchedAt,
    wallet, orders, openOrders, trades, transactions, watchlist, alerts, news, orderbook, klines,
    stats: {
      totalBalanceUsd: wallet.totalUsd, availableUsd: wallet.availableUsd, lockedUsd: wallet.lockedUsd,
      openOrderCount: openOrders.length, tradeCount: trades.length,
      tradedVolumeUsd: round(trades.reduce((s, t) => s + Number(t.total || 0), 0), 2),
      watchlistCount: watchlist.length, triggeredAlerts: alerts.filter(a => a.triggered).length,
      gainers: markets.filter(m => m.change24h > 0).length, losers: markets.filter(m => m.change24h < 0).length
    }
  };
}

module.exports = {
  getPool, ensureDb, resetSeed, getSite, updateSite, mergeSite, DEFAULT_SITE, COINS, ASSETS,
  coinBySymbol, symbolOf, isAdmin, timingSafeEq, integrationsStatus, DISCLAIMER, redact, logApi, getApiLogs,
  getMarkets, seedMarkets, priceOf, getOrderbook, getKlines,
  getWallet, walletRows, listOrders, findOrder, placeOrder, cancelOrder, updateOrder, deleteOrder,
  listTrades, listTransactions, deposit, withdraw,
  listWatchlist, watchlistAction, listAlerts, createAlert, updateAlert, deleteAlert, listNews, bootstrap
};
