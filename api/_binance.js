'use strict';
/* Linn Binance (DEMO) — shared DB / seed / market-data / trading helpers.
   DEMO crypto exchange: fictional balances, simulated orders, NO real trading,
   NO real deposits/withdrawals, NO real money ever moves. Market prices come
   from the Binance public data mirror data-api.binance.vision (primary,
   read-only), then api.binance.com, then CoinGecko, else labelled
   seed prices. Trading is always simulated; nothing is ever sent to Binance.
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
    marketData: 'Binance public data mirror data-api.binance.vision primary (Singapore route, public data only) -> api.binance.com -> CoinGecko -> seed-price fallback (server-side, 30s cache); Fear & Greed via alternative.me (1h cache)',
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
  heroTitle: 'Trade crypto (demo) like a pro', heroSubtitle: 'Live Binance public data (data-api.binance.vision mirror; CoinGecko fallback), simulated orders and a fictional 100,000 USDT demo balance. No real money, ever.',
  announcement: 'DEMO MODE: all balances, orders, deposits and withdrawals are fictional. Nothing here is real trading.',
  promoBanners: [
    { id: 'p1', title: '100,000 USDT demo balance', text: 'Practice spot trading risk-free with fictional funds (demo).', image: '', active: true },
    { id: 'p2', title: '0.10% demo trading fee', text: 'Simulated maker/taker fee on every demo fill.', image: '', active: true }
  ],
  colors: { bg: '#0B0E11', panel: '#161A1E', accent: '#F0B90B', header: '#12161C', footer: '#12161C', button: '#F0B90B', up: '#0ECB81', down: '#F6465D', text: '#EAECEF', muted: '#848E9C' },
  font: 'system-ui',
  footerText: '© Linn Binance (DEMO) — fictional exchange software. ' + DISCLAIMER,
  disclaimer: DISCLAIMER,
  sections: { hero: true, ticker: true, markets: true, trade: true, orderbook: true, chart: true, wallet: true, watchlist: true, alerts: true, news: true, futures: true, earn: true, p2p: true, convert: true, nft: true, launchpad: true, copy: true, bots: true, referral: true, options: true, margin: true, loans: true, pay: true, web3: true, academy: true, vip: true, apikeys: true, subaccounts: true, tax: true, advbots: true, futuresgrid: true, dual: true, sharkfin: true, mining: true, otc: true, giftcards: true, redpackets: true, square: true, announcements: true, footer: true },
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
  // Migrate the stale pre-mirror subtitle stored in DB site content.
  if (/^Live public prices from CoinGecko\b/.test(String(out.heroSubtitle || ''))) out.heroSubtitle = DEFAULT_SITE.heroSubtitle;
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
      // USDT locked: 1,401.40 seed ETH limit buy + 1,000 futures margin + 5,000 earn stake + 2,000 bot
      //   + 1,500 margin collateral + 7,000 sub-account balances (seed extras)
      //   + 1,500 adv bot + 1,000 futures-grid bot + 1,000 dual + 800 shark fin
      //   + 50 gift card + 65 red-packet remainder (new seed extras).
      // USDT available also reflects seed extras: -185 option premiums -145 Pay/card spend
      //   +8,000 loan proceeds +10 Academy reward -4,350 new locks -100 red packet
      //   (35 already claimed by demo claimants, 65 still locked; all DEMO).
      { asset: 'USDT', available: 85328.6, locked: 22316.4 },
      { asset: 'BTC', available: 0.2, locked: 0.3 }, // locked: 0.2 loan collateral + 0.1 sub-account
      { asset: 'ETH', available: 4, locked: 1 }, // locked: 1 sub-account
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
    ...seedExtrasState(now),
    seq: { order: 4, trade: 2, transaction: 2, alert: 3, news: 7, log: 1, futures: 2, earn: 2, p2pOffer: 7, p2pOrder: 3, conversion: 2, nft: 10, launchpadProject: 5, launchpadSubscription: 2, copyTrader: 7, copyFollow: 1, bot: 2, referral: 4, option: 3, margin: 2, loan: 2, payCard: 2, payTx: 3, web3Wallet: 4, web3Tx: 3, academyLesson: 4, academyProgress: 2, apiKey: 3, subAccount: 3, advBot: 2, futuresGridBot: 2, dualProduct: 5, dualSubscription: 2, sharkFinProduct: 4, sharkFinSubscription: 2, miningWorker: 3, miningClaim: 2, otcQuote: 2, giftCard: 2, redPacket: 2, squarePost: 5, squareFollow: 2, announcement: 6, airdrop: 5, supportTicket: 3, addressBook: 3, tradeJournal: 3, dcaPlan: 2, algoOrder: 2 }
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
      for (const ddl of extraTableDdl()) await db.query(ddl);
      await seedDb(db);
    })().catch(e => { ensurePromise = null; throw e; });
  }
  return ensurePromise;
}
async function seedDb(db) {
  const s = seedState();
  const c = await db.query('SELECT count(*)::int AS n FROM bin_wallet');
  const walletEmpty = c.rows[0].n === 0;
  if (walletEmpty) {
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
  // Extras seed independently of the core wallet seed: an already-deployed DB
  // gets the new tables seeded (locking backing funds); a fresh seed already
  // includes those locks in the seeded wallet, so it must not lock again.
  await seedExtrasDb(db, { lockFunds: !walletEmpty });
}
async function resetSeed(db) {
  if (!db) { mem = seedState(); return { persistence: 'memory' }; }
  await ensureDb(db);
  await db.query('TRUNCATE bin_trades,bin_orders,bin_transactions,bin_alerts,bin_watchlist,bin_wallet,bin_news,bin_site_content,bin_api_logs,' + EXTRA_TABLES.join(',') + ' RESTART IDENTITY CASCADE');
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
/* Market data fallback chain: Binance public data mirror
   https://data-api.binance.vision (primary, Singapore route; public market
   data only, no key, read-only — trading here is always DEMO/simulated,
   nothing is ever sent to Binance) -> https://api.binance.com ->
   CoinGecko free public API -> labelled seed prices. Geo-blocks (403/451)
   and outages fall through in order, gracefully, with an honest note.
   Public mirror only: no VPN/proxy evasion, no keys, no orders. */
async function fetchJson(fetchImpl, url, headers, timeoutMs) {
  const r = await fetchImpl(url, { headers, signal: AbortSignal.timeout(timeoutMs || 8000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}
const BINANCE_PUBLIC_BASES = ['https://data-api.binance.vision', 'https://api.binance.com'];
const BINANCE_PUBLIC = BINANCE_PUBLIC_BASES[0];
function binanceBaseLabel(base) {
  return base && base.includes('data-api.binance.vision')
    ? 'Binance public data mirror (data-api.binance.vision'
    : 'Binance public API (api.binance.com';
}
/* Ordered base-URL fallback for every Binance public GET. Returns {json, base}
   so callers can label the actual source honestly. */
async function fetchBinancePublic(fetchImpl, path, timeoutMs) {
  const errors = [];
  for (const base of BINANCE_PUBLIC_BASES) {
    try {
      const json = await fetchJson(fetchImpl, base + path,
        { accept: 'application/json', 'user-agent': 'LinnBinanceDemo/1.0 (demo exchange)' }, timeoutMs || 6000);
      return { json, base };
    } catch (e) {
      errors.push(base.replace('https://', '') + ': ' + e.message);
    }
  }
  throw new Error(errors.join('; '));
}
async function fetchBinanceTickers(fetchImpl) {
  const symbols = COINS.map(c => symbolOf(c));
  const { json: j, base } = await fetchBinancePublic(fetchImpl,
    '/api/v3/ticker/24hr?symbols=' + encodeURIComponent(JSON.stringify(symbols)), 6000);
  if (!Array.isArray(j) || !j.length) throw new Error('Binance returned no tickers');
  const bySymbol = {}; j.forEach(row => { bySymbol[row.symbol] = row; });
  return { bySymbol, base };
}
async function fetchCoinGeckoMarkets(fetchImpl) {
  const ids = COINS.map(c => c.cgId).join(',');
  const url = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=' + encodeURIComponent(ids) +
    '&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=1h,24h,7d';
  const headers = { accept: 'application/json', 'user-agent': 'LinnBinanceDemo/1.0 (demo exchange)' };
  if (process.env.COINGECKO_API_KEY) headers['x-cg-demo-api-key'] = process.env.COINGECKO_API_KEY;
  const j = await fetchJson(fetchImpl, url, headers, 10000);
  if (!Array.isArray(j) || !j.length) throw new Error('CoinGecko returned no markets');
  const byId = {}; j.forEach(row => { byId[row.id] = row; });
  return byId;
}
async function getMarkets(opts) {
  opts = opts || {};
  if (!opts.force && marketsCache && Date.now() - marketsCache.at < 30 * 1000)
    return { ...marketsCache.data, cached: true };
  const fetchImpl = opts.fetchImpl || fetch;
  const [binanceRes, cgRes] = await Promise.allSettled([
    fetchBinanceTickers(fetchImpl), fetchCoinGeckoMarkets(fetchImpl)
  ]);
  const binance = binanceRes.status === 'fulfilled' ? binanceRes.value.bySymbol : null;
  const binanceBase = binanceRes.status === 'fulfilled' ? binanceRes.value.base : null;
  const binanceErr = binanceRes.status === 'rejected' ? binanceRes.reason.message : null;
  const cg = cgRes.status === 'fulfilled' ? cgRes.value : null;
  const cgErr = cgRes.status === 'rejected' ? cgRes.reason.message : null;
  if (binance || cg) {
    const markets = COINS.map((c, i) => {
      const b = binance && binance[symbolOf(c)];
      const row = cg && cg[c.cgId];
      const cgPrice = row && Number(row.current_price) > 0 ? Number(row.current_price) : null;
      const bPrice = b && Number(b.lastPrice) > 0 ? Number(b.lastPrice) : null;
      if (!bPrice && !cgPrice) return seedMarkets()[i];
      const price = bPrice || cgPrice;
      const change24h = bPrice ? round(b.priceChangePercent, 2)
        : round(row.price_change_percentage_24h_in_currency != null ? row.price_change_percentage_24h_in_currency : row.price_change_percentage_24h, 2);
      const spark = row && row.sparkline_in_7d && Array.isArray(row.sparkline_in_7d.price)
        ? row.sparkline_in_7d.price.filter((_, k) => k % 7 === 0).slice(-25).map(p => round(p, 6)) : seedSparkline(c);
      return {
        symbol: symbolOf(c), pair: c.base + '/USDT', base: c.base, quote: 'USDT',
        name: (row && row.name) || c.name,
        price,
        change1h: row && row.price_change_percentage_1h_in_currency != null ? round(row.price_change_percentage_1h_in_currency, 2) : round(change24h / 6, 2),
        change24h,
        change7d: row && row.price_change_percentage_7d_in_currency != null ? round(row.price_change_percentage_7d_in_currency, 2) : round(change24h * 1.8, 2),
        high24h: bPrice ? Number(b.highPrice) : (Number(row.high_24h) || round(price * 1.03, 6)),
        low24h: bPrice ? Number(b.lowPrice) : (Number(row.low_24h) || round(price * 0.97, 6)),
        volume24h: bPrice ? Number(b.quoteVolume) : (Number(row.total_volume) || c.volume24h),
        weightedAvgPrice: bPrice ? Number(b.weightedAvgPrice) : null,
        marketCap: row && Number(row.market_cap) ? Number(row.market_cap) : c.marketCap,
        rank: (row && row.market_cap_rank) || i + 1, color: c.color,
        image: (row && row.image) || null, sparkline: spark,
        source: bPrice ? binanceBaseLabel(binanceBase) + ', live)' : 'CoinGecko (live public prices)'
      };
    });
    let source, note = null;
    if (binance) {
      source = binanceBaseLabel(binanceBase) + ', live prices; trading is DEMO)';
      if (!cg) note = 'CoinGecko enrichment (1h/7d change, market cap, sparkline) unavailable (' + cgErr + ') — core prices are live from ' + binanceBaseLabel(binanceBase) + ').';
    } else {
      source = 'CoinGecko free public API (live prices; trading is DEMO)';
      note = 'Binance public data mirror and API unreachable (' + binanceErr + ') — fell back to CoinGecko live prices.';
    }
    const data = { markets, source, note, fetchedAt: new Date().toISOString(), cached: false, demo: true, disclaimer: DISCLAIMER };
    marketsCache = { at: Date.now(), data };
    return data;
  }
  const bothErr = 'Binance: ' + binanceErr + '; CoinGecko: ' + cgErr;
  if (marketsCache) return { ...marketsCache.data, cached: true, stale: true, note: 'Live market APIs unreachable (' + bothErr + ') — serving last cached prices.' };
  return { markets: seedMarkets(), source: 'Seed prices (demo fallback — live APIs unreachable: ' + bothErr + ')',
    note: 'Binance public data mirror/API and CoinGecko unreachable (' + bothErr + ') — showing labelled demo seed prices.',
    fetchedAt: new Date().toISOString(), cached: false, demo: true, disclaimer: DISCLAIMER };
}
function priceOf(markets, base) {
  if (base === 'USDT') return 1;
  const m = (markets || []).find(x => x.base === base);
  if (m) return Number(m.price);
  const c = COINS.find(x => x.base === base);
  return c ? c.seedPrice : 0;
}
const depthCache = new Map();
async function getOrderbook(symbol, markets, depth, opts) {
  opts = opts || {};
  const coin0 = coinBySymbol(symbol || 'BTCUSDT');
  if (!coin0) throw httpError('Unknown symbol: ' + symbol, 404);
  const n0 = Math.min(50, Math.max(5, parseInt(depth, 10) || 20));
  const cacheKey = coin0.base + ':' + n0;
  const hitDepth = depthCache.get(cacheKey);
  if (!opts.force && hitDepth && Date.now() - hitDepth.at < 8000) return { ...hitDepth.data, cached: true };
  try {
    const fetchImpl = opts.fetchImpl || fetch;
    const { json: j, base } = await fetchBinancePublic(fetchImpl,
      '/api/v3/depth?symbol=' + symbolOf(coin0) + '&limit=' + n0, 5000);
    if (!j || !Array.isArray(j.bids) || !Array.isArray(j.asks) || !j.bids.length || !j.asks.length)
      throw new Error('Binance returned no depth');
    const mapSide = rows => { let cum = 0; return rows.slice(0, n0).map(([price, amount]) => {
      cum = round(cum + Number(amount), 6);
      return { price: Number(price), amount: Number(amount), total: round(Number(price) * Number(amount), 2), cumulative: cum };
    }); };
    const bids = mapSide(j.bids), asks = mapSide(j.asks);
    const midPrice = round((bids[0].price + asks[0].price) / 2, 6);
    const data = {
      symbol: symbolOf(coin0), pair: coin0.base + '/USDT', midPrice, demo: true, cached: false,
      source: binanceBaseLabel(base) + ', real public order book depth; trading is DEMO)',
      note: 'Real Binance public order book via ' + base.replace('https://', '') + ' (read-only). Orders placed here are DEMO/simulated and never sent to Binance.',
      spread: round(asks[0].price - bids[0].price, 6),
      spreadPercent: midPrice ? round((asks[0].price - bids[0].price) / midPrice * 100, 4) : 0,
      bids, asks, updatedAt: new Date().toISOString()
    };
    depthCache.set(cacheKey, { at: Date.now(), data });
    return data;
  } catch (e) {
    const simulated = simulatedOrderbook(symbol, markets, depth);
    simulated.source = 'Simulated demo order book (Binance depth unreachable: ' + e.message + ')';
    simulated.note = 'DEMO order book — Binance public depth unreachable (' + e.message + '), showing simulated depth around the market price.';
    return simulated;
  }
}
async function getRecentTrades(symbol, limit, opts) {
  opts = opts || {};
  const coin = coinBySymbol(symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + symbol, 404);
  const n = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
  try {
    const fetchImpl = opts.fetchImpl || fetch;
    const { json: j, base } = await fetchBinancePublic(fetchImpl,
      '/api/v3/trades?symbol=' + symbolOf(coin) + '&limit=' + n, 5000);
    if (!Array.isArray(j)) throw new Error('Binance returned no trades');
    return { symbol: symbolOf(coin), pair: coin.base + '/USDT', demo: true,
      source: binanceBaseLabel(base) + ', real public recent trades; trading is DEMO)',
      trades: j.slice().reverse().map(t => ({ id: t.id, price: Number(t.price), qty: Number(t.qty),
        quoteQty: Number(t.quoteQty), time: new Date(t.time).toISOString(), isBuyerMaker: !!t.isBuyerMaker })) };
  } catch (e) {
    return { symbol: symbolOf(coin), pair: coin.base + '/USDT', demo: true, trades: [],
      source: 'Unavailable (Binance public data mirror/API unreachable: ' + e.message + ')',
      note: 'Recent public trades unavailable right now; no fabricated trades shown.' };
  }
}
function simulatedOrderbook(symbol, markets, depth) {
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
  if (!opts.force && hit && Date.now() - hit.at < 45 * 1000) return { ...hit.data, cached: true };
  const days = interval === '1d' || interval === '1w' ? 365 : (interval === '4h' ? 30 : (interval === '1h' ? 14 : 1));
  let binanceKlinesErr = null;
  try {
    const fetchImplB = opts.fetchImpl || fetch;
    const { json: jb, base: klinesBase } = await fetchBinancePublic(fetchImplB,
      '/api/v3/klines?symbol=' + symbolOf(coin) + '&interval=' + interval + '&limit=' + n, 6000);
    if (!Array.isArray(jb) || jb.length < 5) throw new Error('Binance returned no candles');
    const candlesB = jb.map(k => ({ time: Math.floor(k[0] / 1000), open: Number(k[1]), high: Number(k[2]),
      low: Number(k[3]), close: Number(k[4]), volume: Number(k[5]) }));
    const dataB = { symbol: symbolOf(coin), pair: coin.base + '/USDT', interval, candles: candlesB,
      source: binanceBaseLabel(klinesBase) + ', real public klines/candles + volume; trading is DEMO)', cached: false, demo: true };
    klinesCache.set(key, { at: Date.now(), data: dataB });
    return dataB;
  } catch (e) { binanceKlinesErr = e.message; }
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
    const data = { symbol: symbolOf(coin), pair: coin.base + '/USDT', interval, candles, source: 'CoinGecko OHLC (live public prices; trading is DEMO)', note: 'Binance public klines unreachable (' + binanceKlinesErr + ') — fell back to CoinGecko OHLC.', cached: false, demo: true };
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
    return { symbol: symbolOf(coin), pair: coin.base + '/USDT', interval, candles, source: 'Synthetic demo candles (Binance klines unreachable: ' + binanceKlinesErr + '; CoinGecko unreachable: ' + e.message + ')', cached: false, demo: true };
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
  const [orderbook, klines, extras] = await Promise.all([
    getOrderbook(defaultSymbol, markets, 20),
    getKlines(defaultSymbol, '1h', 100, markets),
    getExtras(db, markets)
  ]);
  const openOrders = orders.filter(o => o.status === 'open');
  return {
    ok: true, demo: true, disclaimer: DISCLAIMER, site, integrations: integrationsStatus(),
    markets, marketsSource: marketData.source, marketsCached: !!marketData.cached, marketsFetchedAt: marketData.fetchedAt,
    wallet, orders, openOrders, trades, transactions, watchlist, alerts, news, orderbook, klines,
    extras, fearGreed: extras.fearGreed, fearGreedNote: extras.fearGreedNote, marketsNote: marketData.note || null,
    stats: {
      totalBalanceUsd: wallet.totalUsd, availableUsd: wallet.availableUsd, lockedUsd: wallet.lockedUsd,
      openOrderCount: openOrders.length, tradeCount: trades.length,
      tradedVolumeUsd: round(trades.reduce((s, t) => s + Number(t.total || 0), 0), 2),
      watchlistCount: watchlist.length, triggeredAlerts: alerts.filter(a => a.triggered).length,
      gainers: markets.filter(m => m.change24h > 0).length, losers: markets.filter(m => m.change24h < 0).length
    }
  };
}


// ---- Extras: futures / earn / P2P / convert / NFT / launchpad / copy / bots / referral (all DEMO) ----
const EARN_PRODUCTS = [
  { asset: 'USDT', apy: 8.5, minAmount: 10, termDays: 0 },
  { asset: 'BNB', apy: 12, minAmount: 0.1, termDays: 30 },
  { asset: 'ETH', apy: 5.2, minAmount: 0.01, termDays: 0 },
  { asset: 'BTC', apy: 3.1, minAmount: 0.001, termDays: 0 },
  { asset: 'SOL', apy: 9.4, minAmount: 0.1, termDays: 14 }
];
const NFT_GRADIENTS = [
  'linear-gradient(135deg,#F0B90B,#F6465D)', 'linear-gradient(135deg,#627EEA,#9945FF)',
  'linear-gradient(135deg,#0ECB81,#25A4E9)', 'linear-gradient(135deg,#F7931A,#F0B90B)',
  'linear-gradient(135deg,#9945FF,#F6465D)', 'linear-gradient(135deg,#2A5ADA,#00EC97)'
];
const EXTRA_ENTITIES = {
  futuresPositions: { table: 'bin_futures_positions', seq: 'futures', order: 'desc',
    cols: { code: 'code', symbol: 'symbol', side: 'side', leverage: 'leverage', margin: 'margin', entryPrice: 'entry_price', quantity: 'quantity', liquidationPrice: 'liquidation_price', status: 'status', created_at: 'created_at', closed_at: 'closed_at', closePrice: 'close_price', realizedPnl: 'realized_pnl' },
    numeric: ['leverage', 'margin', 'entryPrice', 'quantity', 'liquidationPrice', 'closePrice', 'realizedPnl'] },
  earnPositions: { table: 'bin_earn_positions', seq: 'earn', order: 'desc',
    cols: { code: 'code', asset: 'asset', amount: 'amount', apy: 'apy', status: 'status', started_at: 'started_at', lastClaimAt: 'last_claim_at', claimedReward: 'claimed_reward', termDays: 'term_days' },
    numeric: ['amount', 'apy', 'claimedReward', 'termDays'] },
  p2pOffers: { table: 'bin_p2p_offers', seq: 'p2pOffer', order: 'asc',
    cols: { code: 'code', merchant: 'merchant', side: 'side', asset: 'asset', price: 'price', fiat: 'fiat', minLimit: 'min_limit', maxLimit: 'max_limit', available: 'available', paymentMethods: 'payment_methods', completionRate: 'completion_rate', status: 'status', created_at: 'created_at' },
    numeric: ['price', 'minLimit', 'maxLimit', 'available', 'completionRate'], json: ['paymentMethods'] },
  p2pOrders: { table: 'bin_p2p_orders', seq: 'p2pOrder', order: 'desc',
    cols: { code: 'code', offerCode: 'offer_code', merchant: 'merchant', side: 'side', amount: 'amount', price: 'price', totalFiat: 'total_fiat', fiat: 'fiat', status: 'status', created_at: 'created_at', completed_at: 'completed_at' },
    numeric: ['amount', 'price', 'totalFiat'] },
  conversions: { table: 'bin_conversions', seq: 'conversion', order: 'desc',
    cols: { code: 'code', fromAsset: 'from_asset', toAsset: 'to_asset', fromAmount: 'from_amount', toAmount: 'to_amount', rate: 'rate', feeUsdt: 'fee_usdt', created_at: 'created_at' },
    numeric: ['fromAmount', 'toAmount', 'rate', 'feeUsdt'] },
  nfts: { table: 'bin_nfts', seq: 'nft', order: 'asc',
    cols: { code: 'code', name: 'name', collection: 'collection', price: 'price', asset: 'asset', owner: 'owner', creator: 'creator', emoji: 'emoji', gradient: 'gradient', status: 'status', rarity: 'rarity', created_at: 'created_at' },
    numeric: ['price'] },
  launchpadProjects: { table: 'bin_launchpad_projects', seq: 'launchpadProject', order: 'asc',
    cols: { code: 'code', name: 'name', token: 'token', price: 'price', hardCap: 'hard_cap', raised: 'raised', participants: 'participants', endsAt: 'ends_at', status: 'status', description: 'description', created_at: 'created_at' },
    numeric: ['price', 'hardCap', 'raised', 'participants'] },
  launchpadSubscriptions: { table: 'bin_launchpad_subscriptions', seq: 'launchpadSubscription', order: 'desc',
    cols: { code: 'code', projectCode: 'project_code', token: 'token', amountUsdt: 'amount_usdt', tokens: 'tokens', status: 'status', created_at: 'created_at' },
    numeric: ['amountUsdt', 'tokens'] },
  copyTraders: { table: 'bin_copy_traders', seq: 'copyTrader', order: 'asc',
    cols: { code: 'code', name: 'name', roi30d: 'roi_30d', winRate: 'win_rate', followers: 'followers', aum: 'aum', risk: 'risk', status: 'status' },
    numeric: ['roi30d', 'winRate', 'followers', 'aum'] },
  copyFollows: { table: 'bin_copy_follows', seq: 'copyFollow', order: 'desc',
    cols: { code: 'code', traderCode: 'trader_code', traderName: 'trader_name', allocation: 'allocation', status: 'status', started_at: 'started_at', ended_at: 'ended_at', profit: 'profit' },
    numeric: ['allocation', 'profit'] },
  bots: { table: 'bin_bots', seq: 'bot', order: 'desc',
    cols: { code: 'code', type: 'type', symbol: 'symbol', investment: 'investment', status: 'status', params: 'params', profit: 'profit', startPrice: 'start_price', created_at: 'created_at', stopped_at: 'stopped_at' },
    numeric: ['investment', 'profit', 'startPrice'], json: ['params'] },
  referrals: { table: 'bin_referrals', seq: 'referral', order: 'desc',
    cols: { code: 'code', name: 'name', status: 'status', bonus: 'bonus', joined_at: 'joined_at' },
    numeric: ['bonus'] },
  optionPositions: { table: 'bin_option_positions', seq: 'option', order: 'desc',
    cols: { code: 'code', symbol: 'symbol', optionType: 'option_type', strike: 'strike', expiresAt: 'expires_at', premium: 'premium', premiumPerUnit: 'premium_per_unit', quantity: 'quantity', spotAtBuy: 'spot_at_buy', status: 'status', outcome: 'outcome', payoff: 'payoff', realizedPnl: 'realized_pnl', settlePrice: 'settle_price', created_at: 'created_at', settled_at: 'settled_at' },
    numeric: ['strike', 'premium', 'premiumPerUnit', 'quantity', 'spotAtBuy', 'payoff', 'realizedPnl', 'settlePrice'] },
  marginPositions: { table: 'bin_margin_positions', seq: 'margin', order: 'desc',
    cols: { code: 'code', symbol: 'symbol', side: 'side', leverage: 'leverage', collateral: 'collateral', borrowedAsset: 'borrowed_asset', borrowedAmount: 'borrowed_amount', borrowedValueUsdt: 'borrowed_value_usdt', quantity: 'quantity', entryPrice: 'entry_price', liquidationPrice: 'liquidation_price', interestRateDaily: 'interest_rate_daily', status: 'status', created_at: 'created_at', closed_at: 'closed_at', closePrice: 'close_price', realizedPnl: 'realized_pnl', interestPaid: 'interest_paid' },
    numeric: ['leverage', 'collateral', 'borrowedAmount', 'borrowedValueUsdt', 'quantity', 'entryPrice', 'liquidationPrice', 'interestRateDaily', 'closePrice', 'realizedPnl', 'interestPaid'] },
  loans: { table: 'bin_loans', seq: 'loan', order: 'desc',
    cols: { code: 'code', borrowAsset: 'borrow_asset', borrowAmount: 'borrow_amount', outstanding: 'outstanding', collateralAsset: 'collateral_asset', collateralAmount: 'collateral_amount', apr: 'apr', maxLtv: 'max_ltv', liquidationLtv: 'liquidation_ltv', ltvAtOpen: 'ltv_at_open', accruedInterest: 'accrued_interest', repaidAmount: 'repaid_amount', status: 'status', created_at: 'created_at', lastInterestAt: 'last_interest_at', repaid_at: 'repaid_at' },
    numeric: ['borrowAmount', 'outstanding', 'collateralAmount', 'apr', 'maxLtv', 'liquidationLtv', 'ltvAtOpen', 'accruedInterest', 'repaidAmount'] },
  payCards: { table: 'bin_pay_cards', seq: 'payCard', order: 'asc',
    cols: { code: 'code', label: 'label', last4: 'last4', network: 'network', status: 'status', dailyLimit: 'daily_limit', monthlyLimit: 'monthly_limit', created_at: 'created_at' },
    numeric: ['dailyLimit', 'monthlyLimit'] },
  payTransactions: { table: 'bin_pay_transactions', seq: 'payTx', order: 'desc',
    cols: { code: 'code', merchant: 'merchant', asset: 'asset', amount: 'amount', amountUsdt: 'amount_usdt', method: 'method', status: 'status', note: 'note', created_at: 'created_at' },
    numeric: ['amount', 'amountUsdt'] },
  web3Wallets: { table: 'bin_web3_wallets', seq: 'web3Wallet', order: 'asc',
    cols: { code: 'code', network: 'network', asset: 'asset', address: 'address', balance: 'balance', created_at: 'created_at' },
    numeric: ['balance'] },
  web3Transactions: { table: 'bin_web3_transactions', seq: 'web3Tx', order: 'desc',
    cols: { code: 'code', network: 'network', direction: 'direction', asset: 'asset', amount: 'amount', counterparty: 'counterparty', status: 'status', txHash: 'tx_hash', created_at: 'created_at' },
    numeric: ['amount'] },
  academyLessons: { table: 'bin_academy_lessons', seq: 'academyLesson', order: 'asc',
    cols: { code: 'code', title: 'title', description: 'description', rewardAsset: 'reward_asset', rewardAmount: 'reward_amount', questions: 'questions', created_at: 'created_at' },
    numeric: ['rewardAmount'], json: ['questions'] },
  academyProgress: { table: 'bin_academy_progress', seq: 'academyProgress', order: 'desc',
    cols: { code: 'code', lessonCode: 'lesson_code', score: 'score', totalQuestions: 'total_questions', passed: 'passed', rewardClaimed: 'reward_claimed', rewardAsset: 'reward_asset', rewardAmount: 'reward_amount', completed_at: 'completed_at' },
    numeric: ['score', 'totalQuestions', 'rewardAmount'], boolean: ['passed', 'rewardClaimed'] },
  apiKeys: { table: 'bin_api_keys', seq: 'apiKey', order: 'desc',
    cols: { code: 'code', name: 'name', apiKey: 'api_key', secretHash: 'secret_hash', secretMasked: 'secret_masked', permissions: 'permissions', status: 'status', created_at: 'created_at', lastUsedAt: 'last_used_at', revoked_at: 'revoked_at' },
    json: ['permissions'] },
  subAccounts: { table: 'bin_sub_accounts', seq: 'subAccount', order: 'asc',
    cols: { code: 'code', name: 'name', email: 'email', status: 'status', balances: 'balances', created_at: 'created_at' },
    json: ['balances'] },
  advBots: { table: 'bin_adv_bots', seq: 'advBot', order: 'desc',
    cols: { code: 'code', type: 'type', symbol: 'symbol', investment: 'investment', lowerPrice: 'lower_price', upperPrice: 'upper_price', grids: 'grids', dcaAmount: 'dca_amount', dcaInterval: 'dca_interval', status: 'status', profit: 'profit', startPrice: 'start_price', params: 'params', created_at: 'created_at', stopped_at: 'stopped_at' },
    numeric: ['investment', 'lowerPrice', 'upperPrice', 'grids', 'dcaAmount', 'profit', 'startPrice'], json: ['params'] },
  futuresGridBots: { table: 'bin_futures_grid_bots', seq: 'futuresGridBot', order: 'desc',
    cols: { code: 'code', symbol: 'symbol', direction: 'direction', leverage: 'leverage', lowerPrice: 'lower_price', upperPrice: 'upper_price', grids: 'grids', investment: 'investment', status: 'status', profit: 'profit', entryPrice: 'entry_price', params: 'params', created_at: 'created_at', stopped_at: 'stopped_at' },
    numeric: ['leverage', 'lowerPrice', 'upperPrice', 'grids', 'investment', 'profit', 'entryPrice'], json: ['params'] },
  dualProducts: { table: 'bin_dual_products', seq: 'dualProduct', order: 'asc',
    cols: { code: 'code', asset: 'asset', symbol: 'symbol', direction: 'direction', subscribeAsset: 'subscribe_asset', targetPrice: 'target_price', apr: 'apr', termDays: 'term_days', settlementAt: 'settlement_at', minAmount: 'min_amount', status: 'status', created_at: 'created_at' },
    numeric: ['targetPrice', 'apr', 'termDays', 'minAmount'] },
  dualSubscriptions: { table: 'bin_dual_subscriptions', seq: 'dualSubscription', order: 'desc',
    cols: { code: 'code', productCode: 'product_code', asset: 'asset', symbol: 'symbol', direction: 'direction', subscribeAsset: 'subscribe_asset', amount: 'amount', targetPrice: 'target_price', apr: 'apr', termDays: 'term_days', settlementAt: 'settlement_at', status: 'status', outcome: 'outcome', settlePrice: 'settle_price', yieldAmount: 'yield_amount', settlementAsset: 'settlement_asset', settlementAmount: 'settlement_amount', created_at: 'created_at', settled_at: 'settled_at' },
    numeric: ['amount', 'targetPrice', 'apr', 'termDays', 'settlePrice', 'yieldAmount', 'settlementAmount'] },
  sharkFinProducts: { table: 'bin_shark_fin_products', seq: 'sharkFinProduct', order: 'asc',
    cols: { code: 'code', asset: 'asset', symbol: 'symbol', lowerPrice: 'lower_price', upperPrice: 'upper_price', baseApr: 'base_apr', enhancedApr: 'enhanced_apr', aprTiers: 'apr_tiers', termDays: 'term_days', settlementAt: 'settlement_at', minAmount: 'min_amount', status: 'status', created_at: 'created_at' },
    numeric: ['lowerPrice', 'upperPrice', 'baseApr', 'enhancedApr', 'termDays', 'minAmount'], json: ['aprTiers'] },
  sharkFinSubscriptions: { table: 'bin_shark_fin_subscriptions', seq: 'sharkFinSubscription', order: 'desc',
    cols: { code: 'code', productCode: 'product_code', asset: 'asset', symbol: 'symbol', amount: 'amount', lowerPrice: 'lower_price', upperPrice: 'upper_price', baseApr: 'base_apr', enhancedApr: 'enhanced_apr', aprTiers: 'apr_tiers', termDays: 'term_days', settlementAt: 'settlement_at', status: 'status', outcome: 'outcome', settlePrice: 'settle_price', appliedApr: 'applied_apr', yieldAmount: 'yield_amount', settlementAmount: 'settlement_amount', created_at: 'created_at', settled_at: 'settled_at' },
    numeric: ['amount', 'lowerPrice', 'upperPrice', 'baseApr', 'enhancedApr', 'termDays', 'settlePrice', 'appliedApr', 'yieldAmount', 'settlementAmount'], json: ['aprTiers'] },
  miningWorkers: { table: 'bin_mining_workers', seq: 'miningWorker', order: 'asc',
    cols: { code: 'code', name: 'name', algorithm: 'algorithm', hashrate: 'hashrate', status: 'status', pendingEarnings: 'pending_earnings', totalEarned: 'total_earned', lastAccrualAt: 'last_accrual_at', created_at: 'created_at' },
    numeric: ['hashrate', 'pendingEarnings', 'totalEarned'] },
  miningClaims: { table: 'bin_mining_claims', seq: 'miningClaim', order: 'desc',
    cols: { code: 'code', asset: 'asset', amount: 'amount', amountUsdt: 'amount_usdt', status: 'status', created_at: 'created_at' },
    numeric: ['amount', 'amountUsdt'] },
  otcQuotes: { table: 'bin_otc_quotes', seq: 'otcQuote', order: 'desc',
    cols: { code: 'code', pair: 'pair', symbol: 'symbol', asset: 'asset', side: 'side', amount: 'amount', spotPrice: 'spot_price', quotePrice: 'quote_price', spreadBps: 'spread_bps', totalUsdt: 'total_usdt', status: 'status', expiresAt: 'expires_at', created_at: 'created_at', settled_at: 'settled_at' },
    numeric: ['amount', 'spotPrice', 'quotePrice', 'spreadBps', 'totalUsdt'] },
  giftCards: { table: 'bin_gift_cards', seq: 'giftCard', order: 'desc',
    cols: { code: 'code', giftCode: 'gift_code', amount: 'amount', asset: 'asset', design: 'design', message: 'message', recipient: 'recipient', owner: 'owner', status: 'status', redeemedBy: 'redeemed_by', created_at: 'created_at', redeemed_at: 'redeemed_at' },
    numeric: ['amount'] },
  redPackets: { table: 'bin_red_packets', seq: 'redPacket', order: 'desc',
    cols: { code: 'code', totalAmount: 'total_amount', count: 'count', message: 'message', asset: 'asset', claimedCount: 'claimed_count', claimedAmount: 'claimed_amount', remainingAmount: 'remaining_amount', claims: 'claims', status: 'status', created_at: 'created_at', completed_at: 'completed_at' },
    numeric: ['totalAmount', 'count', 'claimedCount', 'claimedAmount', 'remainingAmount'], json: ['claims'] },
  squarePosts: { table: 'bin_square_posts', seq: 'squarePost', order: 'desc',
    cols: { code: 'code', author: 'author', authorName: 'author_name', content: 'content', symbol: 'symbol', tag: 'tag', likes: 'likes', liked: 'liked', comments: 'comments', created_at: 'created_at' },
    numeric: ['likes', 'comments'], boolean: ['liked'] },
  squareFollows: { table: 'bin_square_follows', seq: 'squareFollow', order: 'desc',
    cols: { code: 'code', author: 'author', status: 'status', created_at: 'created_at' } },
  announcements: { table: 'bin_announcements', seq: 'announcement', order: 'desc',
    cols: { code: 'code', category: 'category', title: 'title', body: 'body', isRead: 'is_read', pinned: 'pinned', published_at: 'published_at', created_at: 'created_at' },
    boolean: ['isRead', 'pinned'] },
  airdrops: { table: 'bin_airdrops', seq: 'airdrop', order: 'asc',
    cols: { code: 'code', name: 'name', asset: 'asset', rewardAmount: 'reward_amount', task: 'task', description: 'description', status: 'status', endsAt: 'ends_at', claimed_at: 'claimed_at', created_at: 'created_at' },
    numeric: ['rewardAmount'] },
  supportTickets: { table: 'bin_support_tickets', seq: 'supportTicket', order: 'desc',
    cols: { code: 'code', category: 'category', subject: 'subject', message: 'message', status: 'status', reply: 'reply', created_at: 'created_at', updated_at: 'updated_at' } },
  addressBook: { table: 'bin_address_book', seq: 'addressBook', order: 'desc',
    cols: { code: 'code', label: 'label', asset: 'asset', network: 'network', address: 'address', status: 'status', created_at: 'created_at' } },
  tradeJournal: { table: 'bin_trade_journal', seq: 'tradeJournal', order: 'desc',
    cols: { code: 'code', symbol: 'symbol', side: 'side', setup: 'setup', thesis: 'thesis', emotion: 'emotion', rating: 'rating', pnlUsdt: 'pnl_usdt', status: 'status', lesson: 'lesson', created_at: 'created_at', updated_at: 'updated_at' },
    numeric: ['rating', 'pnlUsdt'] },
  dcaPlans: { table: 'bin_dca_plans', seq: 'dcaPlan', order: 'desc',
    cols: { code: 'code', asset: 'asset', symbol: 'symbol', amountUsdt: 'amount_usdt', frequency: 'frequency', status: 'status', nextRunAt: 'next_run_at', lastRunAt: 'last_run_at', runs: 'runs', totalInvested: 'total_invested', totalAcquired: 'total_acquired', avgPrice: 'avg_price', created_at: 'created_at' },
    numeric: ['amountUsdt', 'runs', 'totalInvested', 'totalAcquired', 'avgPrice'] },
  algoOrders: { table: 'bin_algo_orders', seq: 'algoOrder', order: 'desc',
    cols: { code: 'code', symbol: 'symbol', asset: 'asset', side: 'side', algoType: 'algo_type', totalUsdt: 'total_usdt', slices: 'slices', executedSlices: 'executed_slices', intervalMins: 'interval_mins', executedUsdt: 'executed_usdt', executedQty: 'executed_qty', avgPrice: 'avg_price', status: 'status', nextRunAt: 'next_run_at', created_at: 'created_at', updated_at: 'updated_at' },
    numeric: ['totalUsdt', 'slices', 'executedSlices', 'intervalMins', 'executedUsdt', 'executedQty', 'avgPrice'] }
};
const EXTRA_TABLES = Object.values(EXTRA_ENTITIES).map(e => e.table)
  .concat(['bin_earn_products', 'bin_referral_profile']);
function extraTableDdl() {
  const stmts = [];
  for (const e of Object.values(EXTRA_ENTITIES)) {
    const cols = ['id SERIAL PRIMARY KEY'];
    for (const [camel, snake] of Object.entries(e.cols)) {
      let type = 'TEXT';
      if (snake === 'code') type = 'TEXT UNIQUE';
      else if ((e.numeric || []).includes(camel)) type = 'NUMERIC';
      else if ((e.boolean || []).includes(camel)) type = 'BOOLEAN';
      else if (/_at$/.test(snake) || snake === 'ends_at') type = 'TIMESTAMPTZ';
      cols.push(snake + ' ' + type);
    }
    stmts.push('CREATE TABLE IF NOT EXISTS ' + e.table + '(' + cols.join(',') + ')');
  }
  stmts.push('CREATE TABLE IF NOT EXISTS bin_earn_products(asset TEXT PRIMARY KEY,apy NUMERIC,min_amount NUMERIC,term_days INT)');
  stmts.push('CREATE TABLE IF NOT EXISTS bin_referral_profile(id INT PRIMARY KEY,code TEXT,commission_rate NUMERIC)');
  return stmts;
}
function entityFromRow(key, row) {
  const e = EXTRA_ENTITIES[key]; const o = { id: row.id };
  for (const [camel, snake] of Object.entries(e.cols)) {
    let v = row[snake];
    if (v != null && (e.numeric || []).includes(camel)) v = Number(v);
    if (v != null && (e.boolean || []).includes(camel)) v = v === true || v === 't' || v === 'true' || v === 1;
    if (v != null && (e.json || []).includes(camel) && typeof v === 'string') { try { v = JSON.parse(v); } catch (err) { v = camel === 'paymentMethods' ? [v] : {}; } }
    if (v instanceof Date) v = v.toISOString();
    o[camel] = v == null ? null : v;
  }
  return o;
}
async function listEntity(db, key) {
  const e = EXTRA_ENTITIES[key];
  let rows;
  if (!db) rows = (mem[key] || []).map(r => ({ ...r }));
  else rows = (await db.query('SELECT * FROM ' + e.table + ' ORDER BY id ASC')).rows.map(r => entityFromRow(key, r));
  rows.sort((a, b) => e.order === 'desc' ? (b.id || 0) - (a.id || 0) : (a.id || 0) - (b.id || 0));
  return rows;
}
async function saveEntity(db, key, obj) {
  const e = EXTRA_ENTITIES[key];
  if (!db) {
    if (!mem[key]) mem[key] = [];
    const i = mem[key].findIndex(x => x.code === obj.code);
    if (i >= 0) { obj.id = mem[key][i].id; mem[key][i] = { ...obj }; }
    else { if (obj.id == null) obj.id = mem.seq[e.seq]++; mem[key].push({ ...obj }); }
    return { ...obj };
  }
  const fields = Object.keys(e.cols);
  const values = fields.map(f => {
    let v = obj[f];
    if (v === undefined) v = null;
    if (v != null && (e.json || []).includes(f) && typeof v !== 'string') v = JSON.stringify(v);
    return v;
  });
  const placeholders = fields.map((_, i) => '$' + (i + 1)).join(',');
  const updates = fields.filter(f => f !== 'code').map(f => e.cols[f] + '=EXCLUDED.' + e.cols[f]).join(',');
  const r = await db.query('INSERT INTO ' + e.table + '(' + fields.map(f => e.cols[f]).join(',') + ') VALUES(' + placeholders +
    ') ON CONFLICT(code) DO UPDATE SET ' + updates + ' RETURNING *', values);
  return entityFromRow(key, r.rows[0]);
}
async function findEntity(db, key, idOrCode) {
  if (idOrCode == null || idOrCode === '') return null;
  const all = await listEntity(db, key);
  return all.find(x => String(x.id) === String(idOrCode) || x.code === String(idOrCode)) || null;
}
function newCode(prefix) { return prefix + '-' + crypto.randomBytes(4).toString('hex').toUpperCase(); }
function seedExtrasState(now) {
  const iso = ms => new Date(ms).toISOString();
  const btc = COINS[0].seedPrice;
  const G = [ // local copy: seedState() runs at module load, before NFT_GRADIENTS const initializes
    'linear-gradient(135deg,#F0B90B,#F6465D)', 'linear-gradient(135deg,#627EEA,#9945FF)',
    'linear-gradient(135deg,#0ECB81,#25A4E9)', 'linear-gradient(135deg,#F7931A,#F0B90B)',
    'linear-gradient(135deg,#9945FF,#F6465D)', 'linear-gradient(135deg,#2A5ADA,#00EC97)'
  ];
  const futEntry = 95500;
  return {
    futuresPositions: [
      { id: 1, code: 'FUT-SEED0001', symbol: 'BTCUSDT', side: 'long', leverage: 10, margin: 1000,
        entryPrice: futEntry, quantity: round(1000 * 10 / futEntry), liquidationPrice: round(futEntry * (1 - 1 / 10 + 0.005), 2),
        status: 'open', created_at: iso(now - 2 * 864e5), closed_at: null, closePrice: null, realizedPnl: null }
    ],
    earnPositions: [
      { id: 1, code: 'EARN-SEED0001', asset: 'USDT', amount: 5000, apy: 8.5, status: 'active',
        started_at: iso(now - 30 * 864e5), lastClaimAt: iso(now - 30 * 864e5), claimedReward: 0, termDays: 0 }
    ],
    p2pOffers: [
      { id: 1, code: 'P2P-SEED0001', merchant: 'DemoMerchant_A', side: 'sell', asset: 'USDT', price: 1.001, fiat: 'USD', minLimit: 10, maxLimit: 10000, available: 25000, paymentMethods: ['Bank Transfer', 'Wise'], completionRate: 99.2, status: 'active', created_at: iso(now - 5 * 864e5) },
      { id: 2, code: 'P2P-SEED0002', merchant: 'CryptoDeskDemo', side: 'sell', asset: 'USDT', price: 1.003, fiat: 'USD', minLimit: 50, maxLimit: 20000, available: 48000, paymentMethods: ['Bank Transfer'], completionRate: 98.7, status: 'active', created_at: iso(now - 5 * 864e5) },
      { id: 3, code: 'P2P-SEED0003', merchant: 'YangonDemoTrader', side: 'sell', asset: 'USDT', price: 0.999, fiat: 'USD', minLimit: 10, maxLimit: 5000, available: 8200, paymentMethods: ['KBZPay (demo)', 'Bank Transfer'], completionRate: 97.9, status: 'active', created_at: iso(now - 4 * 864e5) },
      { id: 4, code: 'P2P-SEED0004', merchant: 'DemoMerchant_A', side: 'buy', asset: 'USDT', price: 0.998, fiat: 'USD', minLimit: 10, maxLimit: 10000, available: 30000, paymentMethods: ['Bank Transfer', 'Wise'], completionRate: 99.2, status: 'active', created_at: iso(now - 5 * 864e5) },
      { id: 5, code: 'P2P-SEED0005', merchant: 'LondonDemoOTC', side: 'buy', asset: 'USDT', price: 0.996, fiat: 'USD', minLimit: 100, maxLimit: 50000, available: 90000, paymentMethods: ['Bank Transfer', 'Revolut (demo)'], completionRate: 99.8, status: 'active', created_at: iso(now - 3 * 864e5) },
      { id: 6, code: 'P2P-SEED0006', merchant: 'SwiftDemoP2P', side: 'sell', asset: 'USDT', price: 1.005, fiat: 'USD', minLimit: 20, maxLimit: 8000, available: 12000, paymentMethods: ['PayPal (demo)', 'Bank Transfer'], completionRate: 96.4, status: 'active', created_at: iso(now - 2 * 864e5) }
    ],
    p2pOrders: [
      { id: 1, code: 'P2PO-SEED0001', offerCode: 'P2P-SEED0001', merchant: 'DemoMerchant_A', side: 'buy', amount: 500, price: 1.001, totalFiat: 500.5, fiat: 'USD', status: 'completed', created_at: iso(now - 864e5), completed_at: iso(now - 864e5) },
      { id: 2, code: 'P2PO-SEED0002', offerCode: 'P2P-SEED0003', merchant: 'YangonDemoTrader', side: 'buy', amount: 200, price: 0.999, totalFiat: 199.8, fiat: 'USD', status: 'pending', created_at: iso(now - 36e5), completed_at: null }
    ],
    conversions: [
      { id: 1, code: 'CONV-SEED0001', fromAsset: 'ETH', toAsset: 'USDT', fromAmount: 0.5, toAmount: round(0.5 * COINS[1].seedPrice * 0.999, 2), rate: COINS[1].seedPrice, feeUsdt: round(0.5 * COINS[1].seedPrice * 0.001, 2), created_at: iso(now - 2 * 864e5) }
    ],
    nfts: [
      { id: 1, code: 'NFT-SEED0001', name: 'Golden Ape #042', collection: 'Demo Apes', price: 850, asset: 'USDT', owner: 'demo-collector-1', creator: 'DemoApesStudio', emoji: '🦍', gradient: G[0], status: 'listed', rarity: 'Legendary', created_at: iso(now - 6 * 864e5) },
      { id: 2, code: 'NFT-SEED0002', name: 'Neon Cat #117', collection: 'Neon Pets (demo)', price: 240, asset: 'USDT', owner: 'demo-collector-2', creator: 'NeonPetsDemo', emoji: '🐱', gradient: G[1], status: 'listed', rarity: 'Rare', created_at: iso(now - 6 * 864e5) },
      { id: 3, code: 'NFT-SEED0003', name: 'Pixel Dragon #008', collection: 'Pixel Realms (demo)', price: 1200, asset: 'USDT', owner: 'demo-collector-3', creator: 'PixelRealmsDemo', emoji: '🐉', gradient: G[2], status: 'listed', rarity: 'Epic', created_at: iso(now - 5 * 864e5) },
      { id: 4, code: 'NFT-SEED0004', name: 'Cosmic Owl #233', collection: 'Cosmic Birds (demo)', price: 180, asset: 'USDT', owner: 'demo-collector-1', creator: 'CosmicBirdsDemo', emoji: '🦉', gradient: G[3], status: 'listed', rarity: 'Common', created_at: iso(now - 5 * 864e5) },
      { id: 5, code: 'NFT-SEED0005', name: 'Diamond Fox #051', collection: 'Gem Animals (demo)', price: 640, asset: 'USDT', owner: 'demo-collector-4', creator: 'GemAnimalsDemo', emoji: '🦊', gradient: G[4], status: 'listed', rarity: 'Epic', created_at: iso(now - 4 * 864e5) },
      { id: 6, code: 'NFT-SEED0006', name: 'Retro Robot #090', collection: 'Retro Bots (demo)', price: 95, asset: 'USDT', owner: 'demo-collector-2', creator: 'RetroBotsDemo', emoji: '🤖', gradient: G[5], status: 'listed', rarity: 'Common', created_at: iso(now - 4 * 864e5) },
      { id: 7, code: 'NFT-SEED0007', name: 'Ocean Turtle #314', collection: 'Ocean Friends (demo)', price: 320, asset: 'USDT', owner: 'demo-collector-5', creator: 'OceanFriendsDemo', emoji: '🐢', gradient: G[2], status: 'listed', rarity: 'Rare', created_at: iso(now - 3 * 864e5) },
      { id: 8, code: 'NFT-SEED0008', name: 'Star Panda #777', collection: 'Star Pandas (demo)', price: 1500, asset: 'USDT', owner: 'demo-collector-3', creator: 'StarPandasDemo', emoji: '🐼', gradient: G[1], status: 'listed', rarity: 'Legendary', created_at: iso(now - 3 * 864e5) },
      { id: 9, code: 'NFT-SEED0009', name: 'Lucky Elephant #001', collection: 'Linn Originals (demo)', price: 500, asset: 'USDT', owner: 'you', creator: 'you', emoji: '🐘', gradient: G[0], status: 'owned', rarity: 'Rare', created_at: iso(now - 2 * 864e5) }
    ],
    launchpadProjects: [
      { id: 1, code: 'LP-SEED0001', name: 'Aurora Chain (demo)', token: 'AUR', price: 0.05, hardCap: 500000, raised: 342500, participants: 1284, endsAt: iso(now + 5 * 864e5), status: 'active', description: 'DEMO launchpad project — fictional Layer-1 chain token sale. No real tokens are issued.', created_at: iso(now - 4 * 864e5) },
      { id: 2, code: 'LP-SEED0002', name: 'Nebula AI (demo)', token: 'NEB', price: 0.12, hardCap: 1000000, raised: 611000, participants: 2031, endsAt: iso(now + 9 * 864e5), status: 'active', description: 'DEMO launchpad project — fictional AI compute network. Simulated subscription only.', created_at: iso(now - 3 * 864e5) },
      { id: 3, code: 'LP-SEED0003', name: 'GreenGrid Energy (demo)', token: 'GRN', price: 0.02, hardCap: 250000, raised: 48000, participants: 392, endsAt: iso(now + 14 * 864e5), status: 'upcoming', description: 'DEMO launchpad project — fictional renewable-energy token. Opens soon (demo).', created_at: iso(now - 864e5) },
      { id: 4, code: 'LP-SEED0004', name: 'OceanPay (demo)', token: 'OCP', price: 0.08, hardCap: 400000, raised: 400000, participants: 3105, endsAt: iso(now - 2 * 864e5), status: 'completed', description: 'DEMO launchpad project — fictional payments token, sale completed (demo).', created_at: iso(now - 12 * 864e5) }
    ],
    launchpadSubscriptions: [
      { id: 1, code: 'LPS-SEED0001', projectCode: 'LP-SEED0001', token: 'AUR', amountUsdt: 500, tokens: 10000, status: 'subscribed', created_at: iso(now - 864e5) }
    ],
    copyTraders: [
      { id: 1, code: 'TRD-SEED0001', name: 'AlphaDemoTrader', roi30d: 42.6, winRate: 68.4, followers: 5210, aum: 2840000, risk: 'high', status: 'active' },
      { id: 2, code: 'TRD-SEED0002', name: 'SteadyDemoBTC', roi30d: 18.2, winRate: 74.1, followers: 8930, aum: 5120000, risk: 'medium', status: 'active' },
      { id: 3, code: 'TRD-SEED0003', name: 'SwingDemoPro', roi30d: 27.9, winRate: 61.7, followers: 3475, aum: 1690000, risk: 'medium', status: 'active' },
      { id: 4, code: 'TRD-SEED0004', name: 'SafeDemoYield', roi30d: 6.4, winRate: 82.3, followers: 11240, aum: 9400000, risk: 'low', status: 'active' },
      { id: 5, code: 'TRD-SEED0005', name: 'MomentumDemoX', roi30d: 63.1, winRate: 55.9, followers: 2180, aum: 980000, risk: 'high', status: 'active' },
      { id: 6, code: 'TRD-SEED0006', name: 'GridDemoMaster', roi30d: 12.8, winRate: 71.2, followers: 6640, aum: 3310000, risk: 'low', status: 'active' }
    ],
    copyFollows: [],
    bots: [
      { id: 1, code: 'BOT-SEED0001', type: 'grid', symbol: 'BTCUSDT', investment: 2000, status: 'running',
        params: { grids: 20, lowerPrice: 85000, upperPrice: 110000 }, profit: 0, startPrice: 96000,
        created_at: iso(now - 3 * 864e5), stopped_at: null }
    ],
    referrals: [
      { id: 1, code: 'REF-SEED0001', name: 'Demo Friend A', status: 'active', bonus: 10, joined_at: iso(now - 6 * 864e5) },
      { id: 2, code: 'REF-SEED0002', name: 'Demo Friend B', status: 'active', bonus: 10, joined_at: iso(now - 3 * 864e5) },
      { id: 3, code: 'REF-SEED0003', name: 'Demo Friend C', status: 'active', bonus: 10, joined_at: iso(now - 864e5) }
    ],
    optionPositions: [
      { id: 1, code: 'OPT-SEED0001', symbol: 'BTCUSDT', optionType: 'call', strike: 100000, expiresAt: iso(now + 14 * 864e5),
        premium: 125, premiumPerUnit: 2500, quantity: 0.05, spotAtBuy: 97420, status: 'open', outcome: null,
        payoff: null, realizedPnl: null, settlePrice: null, created_at: iso(now - 864e5), settled_at: null },
      { id: 2, code: 'OPT-SEED0002', symbol: 'ETHUSDT', optionType: 'put', strike: 3200, expiresAt: iso(now - 2 * 864e5),
        premium: 60, premiumPerUnit: 120, quantity: 0.5, spotAtBuy: 3310, status: 'settled', outcome: 'expired-worthless',
        payoff: 0, realizedPnl: -60, settlePrice: 3412.55, created_at: iso(now - 9 * 864e5), settled_at: iso(now - 2 * 864e5) }
    ],
    marginPositions: [
      { id: 1, code: 'MAR-SEED0001', symbol: 'ETHUSDT', side: 'long', leverage: 3, collateral: 1500,
        borrowedAsset: 'USDT', borrowedAmount: 3000, borrowedValueUsdt: 3000, quantity: round(4500 / 3300),
        entryPrice: 3300, liquidationPrice: 2200, interestRateDaily: 0.0005, status: 'open',
        created_at: iso(now - 2 * 864e5), closed_at: null, closePrice: null, realizedPnl: null, interestPaid: null }
    ],
    loans: [
      { id: 1, code: 'LOAN-SEED0001', borrowAsset: 'USDT', borrowAmount: 8000, outstanding: 8000,
        collateralAsset: 'BTC', collateralAmount: 0.2, apr: 6, maxLtv: 65, liquidationLtv: 85,
        ltvAtOpen: round(8000 / (0.2 * btc) * 100, 2), accruedInterest: 0, repaidAmount: 0, status: 'active',
        created_at: iso(now - 5 * 864e5), lastInterestAt: iso(now - 5 * 864e5), repaid_at: null }
    ],
    payCards: [
      { id: 1, code: 'CARD-SEED0001', label: 'Linn Binance Card (DEMO)', last4: '2026', network: 'DEMO',
        status: 'active', dailyLimit: 2000, monthlyLimit: 20000, created_at: iso(now - 30 * 864e5) }
    ],
    payTransactions: [
      { id: 1, code: 'PAY-SEED0001', merchant: 'Demo Coffee House', asset: 'USDT', amount: 25, amountUsdt: 25,
        method: 'card', status: 'completed (demo)', note: 'DEMO card payment — no real money moved.', created_at: iso(now - 864e5) },
      { id: 2, code: 'PAY-SEED0002', merchant: 'Demo Online Store', asset: 'USDT', amount: 120, amountUsdt: 120,
        method: 'pay', status: 'completed (demo)', note: 'DEMO Binance Pay payment — no real money moved.', created_at: iso(now - 2 * 864e5) }
    ],
    web3Wallets: [
      { id: 1, code: 'W3-SEED0001', network: 'BNB Smart Chain (demo)', asset: 'BNB', balance: 12.5,
        address: '0xDEMO' + '1a2b3c4d'.repeat(4) + '5e6f', created_at: iso(now - 20 * 864e5) },
      { id: 2, code: 'W3-SEED0002', network: 'Ethereum (demo)', asset: 'ETH', balance: 1.25,
        address: '0xDEMO' + '7a8b9c0d'.repeat(4) + '1e2f', created_at: iso(now - 20 * 864e5) },
      { id: 3, code: 'W3-SEED0003', network: 'Solana (demo)', asset: 'SOL', balance: 45,
        address: 'DEMOSolanaWallet' + 'x'.repeat(24), created_at: iso(now - 20 * 864e5) }
    ],
    web3Transactions: [
      { id: 1, code: 'W3TX-SEED0001', network: 'Ethereum (demo)', direction: 'receive', asset: 'ETH', amount: 0.5,
        counterparty: 'DEMO faucet (fictional)', status: 'completed (demo)', txHash: 'DEMO-0x' + 'a'.repeat(32), created_at: iso(now - 3 * 864e5) },
      { id: 2, code: 'W3TX-SEED0002', network: 'BNB Smart Chain (demo)', direction: 'send', asset: 'BNB', amount: 1.2,
        counterparty: '0xDEMO' + '9f8e7d6c'.repeat(4) + '5b4a', status: 'completed (demo)', txHash: 'DEMO-0x' + 'b'.repeat(32), created_at: iso(now - 864e5) }
    ],
    academyLessons: [
      { id: 1, code: 'ACAD-SEED0001', title: 'Crypto Basics (demo lesson)', rewardAsset: 'USDT', rewardAmount: 10,
        description: 'DEMO Academy lesson: what crypto, wallets and exchanges are. Pass the quiz to earn a fictional USDT reward (once).',
        questions: [
          { question: 'What is a crypto wallet used for?', options: ['Storing keys that control your crypto', 'Printing money', 'Mining email'], correctIndex: 0 },
          { question: 'On this site, trading is…', options: ['Real trading on Binance', 'DEMO/simulated with fictional balances', 'Real but tax-free'], correctIndex: 1 },
          { question: 'USDT is designed to track…', options: ['Gold', 'Bitcoin', 'The US dollar'], correctIndex: 2 }
        ], created_at: iso(now - 15 * 864e5) },
      { id: 2, code: 'ACAD-SEED0002', title: 'Spot Trading & Order Types (demo lesson)', rewardAsset: 'USDT', rewardAmount: 15,
        description: 'DEMO Academy lesson: market vs limit orders, fees and slippage. Pass the quiz to earn a fictional USDT reward (once).',
        questions: [
          { question: 'A limit buy order fills when…', options: ['Immediately at any price', 'Price reaches your limit or lower', 'Never'], correctIndex: 1 },
          { question: 'A market order…', options: ['Fills immediately at the best available price', 'Waits for your chosen price', 'Is always free'], correctIndex: 0 },
          { question: 'The demo trading fee here is…', options: ['10%', '0%', '0.10% simulated'], correctIndex: 2 }
        ], created_at: iso(now - 15 * 864e5) },
      { id: 3, code: 'ACAD-SEED0003', title: 'Risk Management (demo lesson)', rewardAsset: 'USDT', rewardAmount: 20,
        description: 'DEMO Academy lesson: leverage, liquidation and position sizing. Pass the quiz to earn a fictional USDT reward (once).',
        questions: [
          { question: 'Higher leverage means…', options: ['Lower risk', 'Bigger gains AND bigger losses', 'Guaranteed profit'], correctIndex: 1 },
          { question: 'Liquidation happens when…', options: ['You log out', 'Price moves so your margin is wiped out', 'You claim rewards'], correctIndex: 1 },
          { question: 'A sensible first step before real money is…', options: ['Borrowing to trade', 'Practising with a demo account', 'Copying strangers'], correctIndex: 1 }
        ], created_at: iso(now - 15 * 864e5) }
    ],
    academyProgress: [
      { id: 1, code: 'QUIZ-SEED0001', lessonCode: 'ACAD-SEED0001', score: 3, totalQuestions: 3, passed: true,
        rewardClaimed: true, rewardAsset: 'USDT', rewardAmount: 10, completed_at: iso(now - 4 * 864e5) }
    ],
    apiKeys: [
      { id: 1, code: 'KEY-SEED0001', name: 'Demo read/trade key', apiKey: 'DEMO-' + 'A1B2C3D4'.repeat(4),
        secretHash: crypto.createHash('sha256').update('demo-seed-secret-not-a-real-key').digest('hex'),
        secretMasked: 'demo••••••0001', permissions: ['read', 'trade'], status: 'active',
        created_at: iso(now - 10 * 864e5), lastUsedAt: iso(now - 864e5), revoked_at: null },
      { id: 2, code: 'KEY-SEED0002', name: 'Old demo key (revoked)', apiKey: 'DEMO-' + 'E5F6A7B8'.repeat(4),
        secretHash: crypto.createHash('sha256').update('demo-seed-secret-revoked-not-real').digest('hex'),
        secretMasked: 'demo••••••0002', permissions: ['read'], status: 'revoked',
        created_at: iso(now - 40 * 864e5), lastUsedAt: null, revoked_at: iso(now - 12 * 864e5) }
    ],
    subAccounts: [
      { id: 1, code: 'SUB-SEED0001', name: 'Trading Sub (demo)', email: 'trading-sub@demo.local', status: 'active',
        balances: { USDT: 5000, BTC: 0.1 }, created_at: iso(now - 18 * 864e5) },
      { id: 2, code: 'SUB-SEED0002', name: 'Savings Sub (demo)', email: 'savings-sub@demo.local', status: 'active',
        balances: { USDT: 2000, ETH: 1 }, created_at: iso(now - 18 * 864e5) }
    ],
    advBots: [
      { id: 1, code: 'ADVBOT-SEED0001', type: 'grid', symbol: 'BTCUSDT', investment: 1500,
        lowerPrice: 85000, upperPrice: 110000, grids: 25, dcaAmount: null, dcaInterval: null,
        status: 'running', profit: 0, startPrice: 96000,
        params: { type: 'grid', symbol: 'BTCUSDT', lowerPrice: 85000, upperPrice: 110000, grids: 25, investment: 1500 },
        created_at: iso(now - 2 * 864e5), stopped_at: null }
    ],
    futuresGridBots: [
      { id: 1, code: 'FGRID-SEED0001', symbol: 'ETHUSDT', direction: 'neutral', leverage: 5,
        lowerPrice: 3000, upperPrice: 3800, grids: 20, investment: 1000, status: 'running',
        profit: 0, entryPrice: 3350,
        params: { symbol: 'ETHUSDT', direction: 'neutral', leverage: 5, lowerPrice: 3000, upperPrice: 3800, grids: 20, investment: 1000 },
        created_at: iso(now - 864e5), stopped_at: null }
    ],
    dualProducts: [
      { id: 1, code: 'DUALP-SEED0001', asset: 'BTC', symbol: 'BTCUSDT', direction: 'buy_low', subscribeAsset: 'USDT',
        targetPrice: round(btc * 0.95, 2), apr: 42.5, termDays: 7, settlementAt: iso(now + 7 * 864e5), minAmount: 10, status: 'active', created_at: iso(now - 864e5) },
      { id: 2, code: 'DUALP-SEED0002', asset: 'BTC', symbol: 'BTCUSDT', direction: 'sell_high', subscribeAsset: 'BTC',
        targetPrice: round(btc * 1.08, 2), apr: 38.2, termDays: 7, settlementAt: iso(now + 7 * 864e5), minAmount: 0.001, status: 'active', created_at: iso(now - 864e5) },
      { id: 3, code: 'DUALP-SEED0003', asset: 'ETH', symbol: 'ETHUSDT', direction: 'buy_low', subscribeAsset: 'USDT',
        targetPrice: round(COINS[1].seedPrice * 0.94, 2), apr: 55.8, termDays: 14, settlementAt: iso(now + 14 * 864e5), minAmount: 10, status: 'active', created_at: iso(now - 864e5) },
      { id: 4, code: 'DUALP-SEED0004', asset: 'ETH', symbol: 'ETHUSDT', direction: 'sell_high', subscribeAsset: 'ETH',
        targetPrice: round(COINS[1].seedPrice * 1.1, 2), apr: 47.6, termDays: 14, settlementAt: iso(now + 14 * 864e5), minAmount: 0.01, status: 'active', created_at: iso(now - 864e5) }
    ],
    dualSubscriptions: [
      { id: 1, code: 'DUAL-SEED0001', productCode: 'DUALP-SEED0001', asset: 'BTC', symbol: 'BTCUSDT', direction: 'buy_low',
        subscribeAsset: 'USDT', amount: 1000, targetPrice: round(btc * 0.95, 2), apr: 42.5, termDays: 7,
        settlementAt: iso(now + 6 * 864e5), status: 'active', outcome: null, settlePrice: null,
        yieldAmount: null, settlementAsset: null, settlementAmount: null,
        created_at: iso(now - 864e5), settled_at: null }
    ],
    sharkFinProducts: [
      { id: 1, code: 'SHARKP-SEED0001', asset: 'BTC', symbol: 'BTCUSDT', lowerPrice: round(btc * 0.9, 2), upperPrice: round(btc * 1.1, 2),
        baseApr: 3.5, enhancedApr: 18.8, termDays: 14, settlementAt: iso(now + 14 * 864e5), minAmount: 10, status: 'active',
        aprTiers: [{ condition: 'in_range', label: 'Price inside range at settlement (demo)', apr: 18.8 }, { condition: 'out_of_range', label: 'Price outside range at settlement (demo)', apr: 3.5 }],
        created_at: iso(now - 864e5) },
      { id: 2, code: 'SHARKP-SEED0002', asset: 'ETH', symbol: 'ETHUSDT', lowerPrice: round(COINS[1].seedPrice * 0.88, 2), upperPrice: round(COINS[1].seedPrice * 1.12, 2),
        baseApr: 4.2, enhancedApr: 24.5, termDays: 21, settlementAt: iso(now + 21 * 864e5), minAmount: 10, status: 'active',
        aprTiers: [{ condition: 'in_range', label: 'Price inside range at settlement (demo)', apr: 24.5 }, { condition: 'out_of_range', label: 'Price outside range at settlement (demo)', apr: 4.2 }],
        created_at: iso(now - 864e5) },
      { id: 3, code: 'SHARKP-SEED0003', asset: 'BNB', symbol: 'BNBUSDT', lowerPrice: round(COINS[2].seedPrice * 0.92, 2), upperPrice: round(COINS[2].seedPrice * 1.08, 2),
        baseApr: 3.1, enhancedApr: 15.6, termDays: 7, settlementAt: iso(now + 7 * 864e5), minAmount: 10, status: 'active',
        aprTiers: [{ condition: 'in_range', label: 'Price inside range at settlement (demo)', apr: 15.6 }, { condition: 'out_of_range', label: 'Price outside range at settlement (demo)', apr: 3.1 }],
        created_at: iso(now - 864e5) }
    ],
    sharkFinSubscriptions: [
      { id: 1, code: 'SHARK-SEED0001', productCode: 'SHARKP-SEED0001', asset: 'BTC', symbol: 'BTCUSDT', amount: 800,
        lowerPrice: round(btc * 0.9, 2), upperPrice: round(btc * 1.1, 2), baseApr: 3.5, enhancedApr: 18.8,
        aprTiers: [{ condition: 'in_range', label: 'Price inside range at settlement (demo)', apr: 18.8 }, { condition: 'out_of_range', label: 'Price outside range at settlement (demo)', apr: 3.5 }],
        termDays: 14, settlementAt: iso(now + 13 * 864e5), status: 'active', outcome: null, settlePrice: null,
        appliedApr: null, yieldAmount: null, settlementAmount: null, created_at: iso(now - 864e5), settled_at: null }
    ],
    miningWorkers: [
      { id: 1, code: 'MINER-SEED0001', name: 'demo-worker-01', algorithm: 'SHA-256 (demo)', hashrate: 110,
        status: 'online', pendingEarnings: 0.00125, totalEarned: 0.0184, lastAccrualAt: iso(now), created_at: iso(now - 20 * 864e5) },
      { id: 2, code: 'MINER-SEED0002', name: 'demo-worker-02', algorithm: 'SHA-256 (demo)', hashrate: 95,
        status: 'online', pendingEarnings: 0.00086, totalEarned: 0.0112, lastAccrualAt: iso(now), created_at: iso(now - 15 * 864e5) }
    ],
    miningClaims: [
      { id: 1, code: 'MCLAIM-SEED0001', asset: 'BTC', amount: 0.0042, amountUsdt: round(0.0042 * btc, 2),
        status: 'completed (demo)', created_at: iso(now - 3 * 864e5) }
    ],
    otcQuotes: [
      { id: 1, code: 'OTC-SEED0001', pair: 'BTC/USDT', symbol: 'BTCUSDT', asset: 'BTC', side: 'buy', amount: 0.01,
        spotPrice: btc, quotePrice: round(btc * 1.001, 2), spreadBps: 20, totalUsdt: round(0.01 * btc * 1.001, 2),
        status: 'quoted', expiresAt: iso(now + 864e5), created_at: iso(now - 36e5), settled_at: null }
    ],
    giftCards: [
      { id: 1, code: 'GCARD-SEED0001', giftCode: 'GIFT-DEMO-2026', amount: 50, asset: 'USDT', design: 'gold',
        message: 'DEMO gift card — fictional USDT, redeem to credit your demo wallet.', recipient: 'you', owner: 'you',
        status: 'active', redeemedBy: null, created_at: iso(now - 864e5), redeemed_at: null }
    ],
    redPackets: [
      { id: 1, code: 'RED-SEED0001', totalAmount: 100, count: 5, message: 'DEMO red packet — good luck! (fictional USDT)',
        asset: 'USDT', claimedCount: 2, claimedAmount: 35, remainingAmount: 65,
        claims: [{ claimant: 'DemoUser_A', amount: 18.5, claimed_at: iso(now - 5 * 36e5) },
                 { claimant: 'DemoUser_B', amount: 16.5, claimed_at: iso(now - 4 * 36e5) }],
        status: 'active', created_at: iso(now - 6 * 36e5), completed_at: null }
    ],
    squarePosts: [
      { id: 1, code: 'SQ-SEED0001', author: 'AlphaDemoTrader', authorName: 'Alpha Demo Trader',
        content: 'DEMO Square post: watching BTC grid levels this week. Fictional community content, not financial advice.',
        symbol: 'BTCUSDT', tag: 'BTC', likes: 128, liked: false, comments: 14, created_at: iso(now - 3 * 36e5) },
      { id: 2, code: 'SQ-SEED0002', author: 'SteadyDemoBTC', authorName: 'Steady Demo BTC',
        content: 'DEMO Square post: DCA reminder — small regular demo buys beat timing the market in practice mode.',
        symbol: 'BTCUSDT', tag: 'DCA', likes: 86, liked: true, comments: 9, created_at: iso(now - 7 * 36e5) },
      { id: 3, code: 'SQ-SEED0003', author: 'GridDemoMaster', authorName: 'Grid Demo Master',
        content: 'DEMO Square post: grid bots work best in ranging demo markets. Backtest before you start one (demo).',
        symbol: 'ETHUSDT', tag: 'Grid', likes: 54, liked: false, comments: 6, created_at: iso(now - 26 * 36e5) },
      { id: 4, code: 'SQ-SEED0004', author: 'SafeDemoYield', authorName: 'Safe Demo Yield',
        content: 'DEMO Square post: structured products explained — dual investment and shark fin, simulated here with fictional funds.',
        symbol: null, tag: 'Learn', likes: 41, liked: false, comments: 4, created_at: iso(now - 50 * 36e5) }
    ],
    squareFollows: [
      { id: 1, code: 'SQF-SEED0001', author: 'SteadyDemoBTC', status: 'following', created_at: iso(now - 5 * 864e5) }
    ],
    announcements: [
      { id: 1, code: 'ANN-SEED0001', category: 'product', title: 'DEMO: Advanced grid/DCA bots and backtesting are live',
        body: 'Fictional demo announcement: try spot grid and DCA bots with simulated funds and a labelled demo backtest. No real trading.',
        isRead: false, pinned: true, published_at: iso(now - 2 * 36e5), created_at: iso(now - 2 * 36e5) },
      { id: 2, code: 'ANN-SEED0002', category: 'product', title: 'DEMO: Dual investment and shark fin structured products added',
        body: 'Fictional demo announcement: subscribe with demo USDT and settle early in demo mode to see simulated yield/conversion.',
        isRead: false, pinned: false, published_at: iso(now - 9 * 36e5), created_at: iso(now - 9 * 36e5) },
      { id: 3, code: 'ANN-SEED0003', category: 'listing', title: 'DEMO listing notice: practice pairs refreshed',
        body: 'Fictional demo announcement: demo market list uses public prices; all orders remain simulated.',
        isRead: false, pinned: false, published_at: iso(now - 30 * 36e5), created_at: iso(now - 30 * 36e5) },
      { id: 4, code: 'ANN-SEED0004', category: 'maintenance', title: 'DEMO maintenance window (fictional)',
        body: 'Fictional demo announcement: no real maintenance is scheduled; this notice exists to demo the announcements center.',
        isRead: true, pinned: false, published_at: iso(now - 3 * 864e5), created_at: iso(now - 3 * 864e5) },
      { id: 5, code: 'ANN-SEED0005', category: 'promotion', title: 'DEMO: Gift cards and red packets now available',
        body: 'Fictional demo announcement: buy a demo gift card or send a demo red packet with fictional USDT.',
        isRead: true, pinned: false, published_at: iso(now - 5 * 864e5), created_at: iso(now - 5 * 864e5) }
    ],
    airdrops: [
      { id: 1, code: 'AIR-SEED0001', name: 'DEMO Welcome Airdrop', asset: 'USDT', rewardAmount: 25,
        task: 'Open the demo exchange (done)', description: 'Fictional airdrop: claim 25 demo USDT. No real tokens.',
        status: 'available', endsAt: iso(now + 14 * 864e5), claimed_at: null, created_at: iso(now - 864e5) },
      { id: 2, code: 'AIR-SEED0002', name: 'DEMO Learn & Earn Bonus', asset: 'BNB', rewardAmount: 0.05,
        task: 'Finish one Academy lesson (demo)', description: 'Fictional airdrop: claim 0.05 demo BNB.',
        status: 'available', endsAt: iso(now + 21 * 864e5), claimed_at: null, created_at: iso(now - 2 * 864e5) },
      { id: 3, code: 'AIR-SEED0003', name: 'DEMO Grid Bot Challenge', asset: 'USDT', rewardAmount: 50,
        task: 'Run a demo grid bot backtest', description: 'Fictional airdrop: claim 50 demo USDT.',
        status: 'available', endsAt: iso(now + 7 * 864e5), claimed_at: null, created_at: iso(now - 3 * 864e5) },
      { id: 4, code: 'AIR-SEED0004', name: 'DEMO Early Tester Reward', asset: 'ETH', rewardAmount: 0.02,
        task: 'Already claimed in this demo seed', description: 'Fictional airdrop shown as claimed.',
        status: 'claimed', endsAt: iso(now + 30 * 864e5), claimed_at: iso(now - 864e5), created_at: iso(now - 5 * 864e5) }
    ],
    supportTickets: [
      { id: 1, code: 'SUP-SEED0001', category: 'account', subject: 'DEMO: How do I reset my demo wallet?',
        message: 'Fictional support ticket: asking how the demo reset works.',
        status: 'answered', reply: 'DEMO support reply: use Admin > Reset demo seed data. Fictional funds only.',
        created_at: iso(now - 2 * 864e5), updated_at: iso(now - 864e5) },
      { id: 2, code: 'SUP-SEED0002', category: 'trading', subject: 'DEMO: Why is my limit order still open?',
        message: 'Fictional support ticket: limit price has not been reached yet.',
        status: 'open', reply: null, created_at: iso(now - 36e5), updated_at: iso(now - 36e5) }
    ],
    addressBook: [
      { id: 1, code: 'ADDR-SEED0001', label: 'My demo wallet', asset: 'USDT', network: 'DEMO',
        address: 'DEMO-0x7a9f3c1e5b8d2046f1a9c3e5b7d902468ace1357', status: 'whitelisted', created_at: iso(now - 4 * 864e5) },
      { id: 2, code: 'ADDR-SEED0002', label: 'Demo savings', asset: 'BTC', network: 'DEMO',
        address: 'DEMO-bc1q7a9f3c1e5b8d2046f1a9c3e5b7d902468ace', status: 'whitelisted', created_at: iso(now - 3 * 864e5) }
    ],
    tradeJournal: [
      { id: 1, code: 'JRN-SEED0001', symbol: 'BTCUSDT', side: 'long', setup: 'Breakout retest (demo)', thesis: 'DEMO journal: practising waiting for confirmation instead of chasing.', emotion: 'calm', rating: 4, pnlUsdt: 125.5, status: 'closed', lesson: 'DEMO lesson: plan worked; size was right.', created_at: iso(now - 2 * 864e5), updated_at: iso(now - 864e5) },
      { id: 2, code: 'JRN-SEED0002', symbol: 'ETHUSDT', side: 'long', setup: 'Dip buy (demo)', thesis: 'DEMO journal: watching support, no real trade.', emotion: 'patient', rating: 3, pnlUsdt: null, status: 'open', lesson: '', created_at: iso(now - 36e5), updated_at: iso(now - 36e5) }
    ],
    dcaPlans: [
      { id: 1, code: 'DCA-SEED0001', asset: 'BTC', symbol: 'BTCUSDT', amountUsdt: 100, frequency: 'weekly', status: 'active', nextRunAt: iso(now - 36e5), lastRunAt: iso(now - 8 * 864e5), runs: 2, totalInvested: 200, totalAcquired: round(200 / btc), avgPrice: btc, created_at: iso(now - 15 * 864e5) }
    ],
    algoOrders: [
      { id: 1, code: 'ALGO-SEED0001', symbol: 'ETHUSDT', asset: 'ETH', side: 'buy', algoType: 'twap', totalUsdt: 1000, slices: 5, executedSlices: 0, intervalMins: 60, executedUsdt: 0, executedQty: 0, avgPrice: null, status: 'active', nextRunAt: iso(now - 36e5), created_at: iso(now - 2 * 36e5), updated_at: iso(now - 36e5) }
    ],
    referralProfile: { code: 'LINNDEMO2026', commissionRate: 20 }
  };
}
/* Seed extras tables when empty (independent of core wallet seed, so an already
   deployed DB gets the new features). When lockFunds is true (wallet already
   existed), lock the USDT backing seeded futures/earn/bot records if available
   balance allows, so balances stay consistent. Fresh seeds already include the
   locks in the seeded wallet, so they must not lock again. Direct SQL only:
   ensureDb is in progress while seeding, so helpers that await it would deadlock. */
async function seedExtrasDb(db, opts) {
  const lockFunds = !!(opts && opts.lockFunds);
  const s = seedExtrasState(Date.now());
  // Wallet adjustments backing newly seeded records, applied only when the
  // wallet already existed (fresh seeds include them in the seeded wallet, so
  // nothing is locked/debited twice) and only for entity groups seeded now.
  const adjustments = [];
  for (const key of Object.keys(EXTRA_ENTITIES)) {
    const e = EXTRA_ENTITIES[key];
    const c = await db.query('SELECT count(*)::int AS n FROM ' + e.table);
    if (c.rows[0].n > 0) continue;
    for (const row of s[key] || []) await saveEntity(db, key, { ...row, id: undefined });
    if (key === 'futuresPositions') adjustments.push({ lockAsset: 'USDT', lockAmount: 1000 });
    if (key === 'earnPositions') adjustments.push({ lockAsset: 'USDT', lockAmount: 5000 });
    if (key === 'bots') adjustments.push({ lockAsset: 'USDT', lockAmount: 2000 });
    if (key === 'optionPositions') adjustments.push({ debitAsset: 'USDT', debitAmount: 185 }); // seed premiums paid
    if (key === 'marginPositions') adjustments.push({ lockAsset: 'USDT', lockAmount: 1500 }); // seed margin collateral
    if (key === 'loans') adjustments.push({ lockAsset: 'BTC', lockAmount: 0.2, creditAsset: 'USDT', creditAmount: 8000, creditRequiresLock: true });
    if (key === 'payTransactions') adjustments.push({ debitAsset: 'USDT', debitAmount: 145 }); // seed Pay/card spend
    if (key === 'academyProgress') adjustments.push({ creditAsset: 'USDT', creditAmount: 10 }); // seed quiz reward
    if (key === 'subAccounts') adjustments.push(
      { lockAsset: 'USDT', lockAmount: 7000 }, { lockAsset: 'BTC', lockAmount: 0.1 }, { lockAsset: 'ETH', lockAmount: 1 });
    if (key === 'advBots') adjustments.push({ lockAsset: 'USDT', lockAmount: 1500 }); // seed adv grid bot
    if (key === 'futuresGridBots') adjustments.push({ lockAsset: 'USDT', lockAmount: 1000 }); // seed futures grid bot
    if (key === 'dualSubscriptions') adjustments.push({ lockAsset: 'USDT', lockAmount: 1000 }); // seed dual subscription
    if (key === 'sharkFinSubscriptions') adjustments.push({ lockAsset: 'USDT', lockAmount: 800 }); // seed shark fin subscription
    if (key === 'giftCards') adjustments.push({ lockAsset: 'USDT', lockAmount: 50 }); // seed active gift card
    if (key === 'redPackets') adjustments.push(
      { lockAsset: 'USDT', lockAmount: 65, debitAsset: 'USDT', debitAmount: 35, debitRequiresLock: true }); // 65 unclaimed locked, 35 paid to demo claimants
  }
  const pc = await db.query('SELECT count(*)::int AS n FROM bin_earn_products');
  if (pc.rows[0].n === 0)
    for (const p of EARN_PRODUCTS)
      await db.query('INSERT INTO bin_earn_products(asset,apy,min_amount,term_days) VALUES($1,$2,$3,$4)', [p.asset, p.apy, p.minAmount, p.termDays]);
  const rp = await db.query('SELECT code FROM bin_referral_profile WHERE id=1');
  if (!rp.rows.length)
    await db.query('INSERT INTO bin_referral_profile(id,code,commission_rate) VALUES(1,$1,$2)', [s.referralProfile.code, s.referralProfile.commissionRate]);
  if (lockFunds) {
    const walletRow = async asset => {
      const w = await db.query('SELECT available,locked FROM bin_wallet WHERE asset=$1', [asset]);
      return w.rows.length ? { available: Number(w.rows[0].available), locked: Number(w.rows[0].locked) } : null;
    };
    const writeWallet = (asset, available, locked) =>
      db.query('UPDATE bin_wallet SET available=$1,locked=$2,updated_at=now() WHERE asset=$3',
        [round(Math.max(0, available)), round(Math.max(0, locked)), asset]);
    for (const adj of adjustments) {
      let lockOk = true;
      if (adj.lockAsset) {
        lockOk = false;
        const w = await walletRow(adj.lockAsset);
        const need = adj.lockAmount + (adj.debitRequiresLock && adj.debitAsset === adj.lockAsset ? adj.debitAmount : 0);
        if (w && w.available >= need) {
          await writeWallet(adj.lockAsset, w.available - adj.lockAmount, w.locked + adj.lockAmount);
          lockOk = true;
        }
      }
      if (adj.debitAsset && (!adj.debitRequiresLock || lockOk)) {
        const w = await walletRow(adj.debitAsset);
        if (w && w.available >= adj.debitAmount)
          await writeWallet(adj.debitAsset, w.available - adj.debitAmount, w.locked);
      }
      if (adj.creditAsset && (!adj.creditRequiresLock || lockOk)) {
        const w = await walletRow(adj.creditAsset);
        if (w) await writeWallet(adj.creditAsset, w.available + adj.creditAmount, w.locked);
        else await db.query('INSERT INTO bin_wallet(asset,available,locked) VALUES($1,$2,0)', [adj.creditAsset, adj.creditAmount]);
      }
    }
  }
}
// ---- Wallet primitives for extras ----
async function balOf(db, asset) {
  const rows = await walletRows(db);
  return rows.find(x => x.asset === asset) || { asset, available: 0, locked: 0 };
}
async function debitAvailable(db, asset, amount) {
  const w = await balOf(db, asset);
  if (w.available < amount) throw httpError('Insufficient demo ' + asset + ': need ' + round(amount) + ', available ' + round(w.available), 409);
  await setWallet(db, asset, w.available - amount, w.locked);
}
async function creditAvailable(db, asset, amount) {
  const w = await balOf(db, asset);
  await setWallet(db, asset, w.available + amount, w.locked);
}
async function lockAvailable(db, asset, amount) {
  const w = await balOf(db, asset);
  if (w.available < amount) throw httpError('Insufficient demo ' + asset + ': need ' + round(amount) + ', available ' + round(w.available), 409);
  await setWallet(db, asset, w.available - amount, w.locked + amount);
}
async function unlockToAvailable(db, asset, lockedAmount, creditAmount) {
  const w = await balOf(db, asset);
  await setWallet(db, asset, w.available + (creditAmount == null ? lockedAmount : creditAmount), Math.max(0, w.locked - lockedAmount));
}
function posAmount(v, label) {
  const n = Number(v);
  if (!(n > 0) || n > 1e12) throw httpError('A positive ' + (label || 'amount') + ' is required');
  return round(n);
}
function validAsset(v) {
  const a = String(v || '').toUpperCase();
  if (!ASSETS.includes(a)) throw httpError('Unknown asset: ' + (v || '') + ' (supported: ' + ASSETS.join(', ') + ')');
  return a;
}
// ---- Futures (DEMO) ----
function enrichFutures(p, markets) {
  const coin = coinBySymbol(p.symbol);
  const markPrice = p.status === 'open' ? (coin ? priceOf(markets, coin.base) : p.entryPrice) : (p.closePrice != null ? p.closePrice : p.entryPrice);
  let unrealizedPnl = 0;
  if (p.status === 'open')
    unrealizedPnl = round(p.side === 'long' ? p.quantity * (markPrice - p.entryPrice) : p.quantity * (p.entryPrice - markPrice), 2);
  const pnlForPercent = p.status === 'open' ? unrealizedPnl : (p.realizedPnl || 0);
  return { ...p, markPrice: round(markPrice, 6), unrealizedPnl,
    pnlPercent: p.margin ? round(pnlForPercent / p.margin * 100, 2) : 0, demo: true };
}
async function listFutures(db, markets) {
  if (db) await ensureDb(db);
  let positions = await listEntity(db, 'futuresPositions');
  for (const p of positions) {
    if (p.status !== 'open') continue;
    const coin = coinBySymbol(p.symbol);
    const mark = coin ? priceOf(markets, coin.base) : p.entryPrice;
    const liquidated = p.side === 'long' ? mark <= p.liquidationPrice : mark >= p.liquidationPrice;
    if (liquidated) {
      p.status = 'liquidated'; p.closePrice = round(mark, 6); p.realizedPnl = -p.margin;
      p.closed_at = new Date().toISOString();
      await saveEntity(db, 'futuresPositions', p);
      await unlockToAvailable(db, 'USDT', p.margin, 0); // margin lost (demo)
    }
  }
  positions = (await listEntity(db, 'futuresPositions')).map(p => enrichFutures(p, markets));
  const open = positions.filter(p => p.status === 'open');
  const stats = {
    openCount: open.length,
    closedCount: positions.filter(p => p.status === 'closed').length,
    liquidatedCount: positions.filter(p => p.status === 'liquidated').length,
    totalMargin: round(open.reduce((s, p) => s + p.margin, 0), 2),
    totalUnrealizedPnl: round(open.reduce((s, p) => s + p.unrealizedPnl, 0), 2),
    totalRealizedPnl: round(positions.reduce((s, p) => s + (p.realizedPnl || 0), 0), 2)
  };
  return { positions, stats, demo: true, note: 'DEMO futures — simulated leverage, fictional margin, no real trading.' };
}
async function openFuturesPosition(db, input, markets) {
  if (db) await ensureDb(db);
  const coin = coinBySymbol(input.symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + (input.symbol || ''), 404);
  const side = String(input.side || '').toLowerCase();
  if (!['long', 'short'].includes(side)) throw httpError('side must be long or short');
  const leverage = Math.round(Number(input.leverage));
  if (!(leverage >= 1 && leverage <= 50)) throw httpError('leverage must be between 1 and 50');
  const margin = posAmount(input.margin, 'margin');
  const entryPrice = priceOf(markets, coin.base);
  if (!(entryPrice > 0)) throw httpError('No market price for ' + coin.base, 409);
  await lockAvailable(db, 'USDT', margin);
  const liquidationPrice = side === 'long'
    ? entryPrice * (1 - 1 / leverage + 0.005)
    : entryPrice * (1 + 1 / leverage - 0.005);
  const position = await saveEntity(db, 'futuresPositions', {
    code: newCode('FUT'), symbol: symbolOf(coin), side, leverage, margin,
    entryPrice: round(entryPrice, 6), quantity: round(margin * leverage / entryPrice),
    liquidationPrice: round(liquidationPrice, 6), status: 'open',
    created_at: new Date().toISOString(), closed_at: null, closePrice: null, realizedPnl: null
  });
  return { position: enrichFutures(position, markets), demo: true, note: 'DEMO futures position opened; margin locked in demo wallet.' };
}
async function closeFuturesPosition(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  await listFutures(db, markets); // run liquidation check first
  const p = await findEntity(db, 'futuresPositions', idOrCode);
  if (!p) throw httpError('Futures position not found', 404);
  if (p.status !== 'open') throw httpError('Position is not open (status: ' + p.status + ')', 409);
  const coin = coinBySymbol(p.symbol);
  const mark = coin ? priceOf(markets, coin.base) : p.entryPrice;
  const rawPnl = p.side === 'long' ? p.quantity * (mark - p.entryPrice) : p.quantity * (p.entryPrice - mark);
  const realizedPnl = round(Math.max(-p.margin, rawPnl), 2);
  p.status = 'closed'; p.closePrice = round(mark, 6); p.realizedPnl = realizedPnl;
  p.closed_at = new Date().toISOString();
  const saved = await saveEntity(db, 'futuresPositions', p);
  await unlockToAvailable(db, 'USDT', p.margin, Math.max(0, p.margin + realizedPnl));
  return { position: enrichFutures(saved, markets), demo: true, note: 'DEMO futures position closed; margin + PnL returned to demo wallet (loss capped at margin).' };
}
// ---- Earn / staking (DEMO) ----
async function listEarnProducts(db) {
  if (!db) return EARN_PRODUCTS.map(p => ({ ...p }));
  await ensureDb(db);
  const rows = (await db.query('SELECT asset,apy,min_amount,term_days FROM bin_earn_products')).rows;
  if (!rows.length) return EARN_PRODUCTS.map(p => ({ ...p }));
  const order = EARN_PRODUCTS.map(p => p.asset);
  return rows.map(r => ({ asset: r.asset, apy: Number(r.apy), minAmount: Number(r.min_amount), termDays: Number(r.term_days) }))
    .sort((a, b) => order.indexOf(a.asset) - order.indexOf(b.asset));
}
function earnAccrued(p, nowMs) {
  if (p.status !== 'active') return 0;
  const since = new Date(p.lastClaimAt || p.started_at).getTime();
  const elapsedYears = Math.max(0, (nowMs || Date.now()) - since) / (365 * 864e5);
  return round(p.amount * p.apy / 100 * elapsedYears);
}
const enrichEarn = p => ({ ...p, accruedReward: earnAccrued(p), demo: true });
async function listEarn(db) {
  if (db) await ensureDb(db);
  const [products, positions] = await Promise.all([listEarnProducts(db), listEntity(db, 'earnPositions')]);
  return { products, positions: positions.map(enrichEarn), demo: true, note: 'DEMO earn — simulated APY rewards, fictional funds.' };
}
async function stakeEarn(db, input) {
  if (db) await ensureDb(db);
  const asset = validAsset(input.asset || 'USDT');
  const products = await listEarnProducts(db);
  const product = products.find(p => p.asset === asset);
  if (!product) throw httpError('No demo earn product for ' + asset + ' (available: ' + products.map(p => p.asset).join(', ') + ')', 404);
  const amount = posAmount(input.amount);
  if (amount < product.minAmount) throw httpError('Minimum stake for ' + asset + ' is ' + product.minAmount, 409);
  await lockAvailable(db, asset, amount);
  const nowIso = new Date().toISOString();
  const earnPosition = await saveEntity(db, 'earnPositions', {
    code: newCode('EARN'), asset, amount, apy: product.apy, status: 'active',
    started_at: nowIso, lastClaimAt: nowIso, claimedReward: 0, termDays: product.termDays
  });
  return { earnPosition: enrichEarn(earnPosition), position: enrichEarn(earnPosition), demo: true, note: 'DEMO stake placed; funds locked in demo wallet.' };
}
async function claimEarn(db, idOrCode) {
  if (db) await ensureDb(db);
  const p = await findEntity(db, 'earnPositions', idOrCode);
  if (!p) throw httpError('Earn position not found', 404);
  if (p.status !== 'active') throw httpError('Earn position is not active (status: ' + p.status + ')', 409);
  const reward = earnAccrued(p);
  if (reward > 0) await creditAvailable(db, p.asset, reward);
  p.claimedReward = round((p.claimedReward || 0) + reward);
  p.lastClaimAt = new Date().toISOString();
  const saved = await saveEntity(db, 'earnPositions', p);
  return { earnPosition: enrichEarn(saved), position: enrichEarn(saved), claimedReward: reward, demo: true, note: 'DEMO earn rewards claimed to available balance.' };
}
async function unstakeEarn(db, idOrCode) {
  if (db) await ensureDb(db);
  const p = await findEntity(db, 'earnPositions', idOrCode);
  if (!p) throw httpError('Earn position not found', 404);
  if (p.status !== 'active') throw httpError('Earn position is not active (status: ' + p.status + ')', 409);
  const reward = earnAccrued(p);
  p.claimedReward = round((p.claimedReward || 0) + reward);
  p.status = 'unstaked'; p.lastClaimAt = new Date().toISOString();
  const saved = await saveEntity(db, 'earnPositions', p);
  await unlockToAvailable(db, p.asset, p.amount, p.amount + reward);
  return { earnPosition: enrichEarn(saved), position: enrichEarn(saved), claimedReward: reward, demo: true, note: 'DEMO unstake complete; principal + rewards returned to available balance.' };
}
// ---- P2P (DEMO) ----
async function listP2P(db) {
  if (db) await ensureDb(db);
  const [offers, orders] = await Promise.all([listEntity(db, 'p2pOffers'), listEntity(db, 'p2pOrders')]);
  return { offers, orders, demo: true, note: 'DEMO P2P — fictional merchants and escrow; no real fiat or crypto moves. Offer side sell = merchant selling USDT (you buy); buy = merchant buying (you sell).' };
}
async function createP2POffer(db, input) {
  if (db) await ensureDb(db);
  const side = String(input.side || '').toLowerCase();
  if (!['buy', 'sell'].includes(side)) throw httpError('side must be buy or sell (merchant side)');
  const price = posAmount(input.price, 'price');
  const available = posAmount(input.available, 'available');
  const minLimit = Number(input.minLimit) > 0 ? round(Number(input.minLimit), 2) : 10;
  const maxLimit = Number(input.maxLimit) > 0 ? round(Number(input.maxLimit), 2) : 10000;
  if (maxLimit < minLimit) throw httpError('maxLimit must be >= minLimit');
  let paymentMethods = input.paymentMethods;
  if (typeof paymentMethods === 'string') paymentMethods = paymentMethods.split(',').map(s => s.trim()).filter(Boolean);
  if (!Array.isArray(paymentMethods) || !paymentMethods.length) paymentMethods = ['Bank Transfer'];
  const offer = await saveEntity(db, 'p2pOffers', {
    code: newCode('P2P'), merchant: String(input.merchant || 'You (demo)').slice(0, 60), side,
    asset: 'USDT', price, fiat: String(input.fiat || 'USD').toUpperCase().slice(0, 8),
    minLimit, maxLimit, available, paymentMethods: paymentMethods.slice(0, 6).map(String),
    completionRate: 100, status: 'active', created_at: new Date().toISOString()
  });
  return { offer, demo: true, note: 'DEMO P2P offer created (fictional merchant listing).' };
}
async function placeP2POrder(db, input) {
  if (db) await ensureDb(db);
  const offer = await findEntity(db, 'p2pOffers', input.offerId != null ? input.offerId : input.offerCode);
  if (!offer) throw httpError('P2P offer not found', 404);
  if (offer.status !== 'active') throw httpError('P2P offer is not active (status: ' + offer.status + ')', 409);
  const amount = posAmount(input.amount);
  const totalFiat = round(amount * offer.price, 2);
  if (amount > offer.available) throw httpError('Amount exceeds offer availability (' + offer.available + ' USDT)', 409);
  if (totalFiat < offer.minLimit || totalFiat > offer.maxLimit)
    throw httpError('Order total ' + totalFiat + ' ' + offer.fiat + ' is outside offer limits ' + offer.minLimit + '-' + offer.maxLimit + ' ' + offer.fiat, 409);
  const userSide = offer.side === 'sell' ? 'buy' : 'sell';
  if (userSide === 'sell') await lockAvailable(db, 'USDT', amount); // escrow lock (demo)
  offer.available = round(offer.available - amount);
  await saveEntity(db, 'p2pOffers', offer);
  const order = await saveEntity(db, 'p2pOrders', {
    code: newCode('P2PO'), offerCode: offer.code, merchant: offer.merchant, side: userSide,
    amount, price: offer.price, totalFiat, fiat: offer.fiat, status: 'pending',
    created_at: new Date().toISOString(), completed_at: null
  });
  return { order, demo: true, note: userSide === 'sell'
    ? 'DEMO P2P sell order pending; USDT locked in demo escrow.'
    : 'DEMO P2P buy order pending (demo escrow); complete it to receive USDT.' };
}
async function completeP2POrder(db, idOrCode) {
  if (db) await ensureDb(db);
  const order = await findEntity(db, 'p2pOrders', idOrCode);
  if (!order) throw httpError('P2P order not found', 404);
  if (order.status !== 'pending') throw httpError('P2P order is not pending (status: ' + order.status + ')', 409);
  if (order.side === 'buy') await creditAvailable(db, 'USDT', order.amount);
  else await unlockToAvailable(db, 'USDT', order.amount, 0); // escrow released to merchant (demo)
  order.status = 'completed'; order.completed_at = new Date().toISOString();
  const saved = await saveEntity(db, 'p2pOrders', order);
  return { order: saved, demo: true, note: 'DEMO P2P order completed and settled in demo wallet. No real fiat moved.' };
}
async function cancelP2POrder(db, idOrCode) {
  if (db) await ensureDb(db);
  const order = await findEntity(db, 'p2pOrders', idOrCode);
  if (!order) throw httpError('P2P order not found', 404);
  if (order.status !== 'pending') throw httpError('P2P order is not pending (status: ' + order.status + ')', 409);
  if (order.side === 'sell') await unlockToAvailable(db, 'USDT', order.amount, order.amount);
  const offer = await findEntity(db, 'p2pOffers', order.offerCode);
  if (offer) { offer.available = round(offer.available + order.amount); await saveEntity(db, 'p2pOffers', offer); }
  order.status = 'cancelled'; order.completed_at = new Date().toISOString();
  const saved = await saveEntity(db, 'p2pOrders', order);
  return { order: saved, demo: true, note: 'DEMO P2P order cancelled; any escrow lock released.' };
}
// ---- Convert / swap (DEMO) ----
function convertQuoteCalc(input, markets) {
  const fromAsset = validAsset(input.fromAsset || input.from || 'USDT');
  const toAsset = validAsset(input.toAsset || input.to || 'BTC');
  if (fromAsset === toAsset) throw httpError('fromAsset and toAsset must differ');
  const fromAmount = posAmount(input.amount != null ? input.amount : input.fromAmount);
  const fromPrice = priceOf(markets, fromAsset), toPrice = priceOf(markets, toAsset);
  if (!(fromPrice > 0) || !(toPrice > 0)) throw httpError('No market price for conversion pair', 409);
  const rate = fromPrice / toPrice;
  const feeUsdt = round(fromAmount * fromPrice * 0.001, 2); // 0.1% demo fee
  const toAmount = round(fromAmount * rate * 0.999);
  return { fromAsset, toAsset, fromAmount, toAmount, rate: round(rate), feeUsdt, feeRate: 0.001, demo: true,
    note: 'DEMO convert quote from live market prices with 0.1% simulated fee.' };
}
async function listConvertHistory(db) {
  if (db) await ensureDb(db);
  return { history: await listEntity(db, 'conversions'), demo: true };
}
async function convertAssets(db, input, markets) {
  if (db) await ensureDb(db);
  const quote = convertQuoteCalc(input, markets);
  await debitAvailable(db, quote.fromAsset, quote.fromAmount);
  await creditAvailable(db, quote.toAsset, quote.toAmount);
  const conversion = await saveEntity(db, 'conversions', {
    code: newCode('CONV'), fromAsset: quote.fromAsset, toAsset: quote.toAsset,
    fromAmount: quote.fromAmount, toAmount: quote.toAmount, rate: quote.rate, feeUsdt: quote.feeUsdt,
    created_at: new Date().toISOString()
  });
  return { conversion, quote, demo: true, note: 'DEMO conversion completed in demo wallet.' };
}
// ---- NFT marketplace (DEMO) ----
async function listNfts(db) {
  if (db) await ensureDb(db);
  const all = await listEntity(db, 'nfts');
  return { listings: all.filter(n => n.status === 'listed'), owned: all.filter(n => n.owner === 'you'),
    nfts: all, demo: true, note: 'DEMO NFT marketplace — fictional NFTs, demo USDT only.' };
}
async function buyNft(db, idOrCode) {
  if (db) await ensureDb(db);
  const nft = await findEntity(db, 'nfts', idOrCode);
  if (!nft) throw httpError('NFT not found', 404);
  if (nft.status !== 'listed') throw httpError('NFT is not listed for sale (status: ' + nft.status + ')', 409);
  if (nft.owner === 'you') throw httpError('You already own this demo NFT', 409);
  await debitAvailable(db, 'USDT', nft.price);
  nft.owner = 'you'; nft.status = 'owned';
  const saved = await saveEntity(db, 'nfts', nft);
  return { nft: saved, demo: true, note: 'DEMO NFT purchased with fictional USDT.' };
}
async function sellNft(db, idOrCode, input) {
  if (db) await ensureDb(db);
  const nft = await findEntity(db, 'nfts', idOrCode);
  if (!nft) throw httpError('NFT not found', 404);
  if (nft.owner !== 'you') throw httpError('You do not own this demo NFT', 409);
  nft.price = posAmount(input && input.price, 'price');
  nft.status = 'listed';
  const saved = await saveEntity(db, 'nfts', nft);
  return { nft: saved, demo: true, note: 'DEMO NFT listed for sale.' };
}
async function mintNft(db, input) {
  if (db) await ensureDb(db);
  const name = String(input.name || '').trim().slice(0, 80);
  if (!name) throw httpError('NFT name is required');
  const price = input.price != null && Number(input.price) > 0 ? round(Number(input.price), 2) : 0;
  const listed = input.listed === true || input.listed === 'true' || String(input.status || '').toLowerCase() === 'listed';
  if (listed && !(price > 0)) throw httpError('A positive price is required to list a minted NFT');
  const nft = await saveEntity(db, 'nfts', {
    code: newCode('NFT'), name, collection: String(input.collection || 'Linn Originals (demo)').slice(0, 60),
    price, asset: 'USDT', owner: 'you', creator: 'you',
    emoji: String(input.emoji || '🎨').slice(0, 8),
    gradient: String(input.gradient || NFT_GRADIENTS[hashStr(name) % NFT_GRADIENTS.length]).slice(0, 200),
    status: listed ? 'listed' : 'owned',
    rarity: String(input.rarity || 'Common').slice(0, 20), created_at: new Date().toISOString()
  });
  return { nft, demo: true, note: 'DEMO NFT minted (fictional, no blockchain).' };
}
// ---- Launchpad (DEMO) ----
async function listLaunchpad(db) {
  if (db) await ensureDb(db);
  const [projects, subscriptions] = await Promise.all([listEntity(db, 'launchpadProjects'), listEntity(db, 'launchpadSubscriptions')]);
  return { projects, subscriptions, demo: true, note: 'DEMO launchpad — fictional token sales, simulated subscriptions only.' };
}
async function subscribeLaunchpad(db, input) {
  if (db) await ensureDb(db);
  const project = await findEntity(db, 'launchpadProjects', input.projectId != null ? input.projectId : input.projectCode);
  if (!project) throw httpError('Launchpad project not found', 404);
  if (project.status !== 'active') throw httpError('Launchpad project is not active (status: ' + project.status + ')', 409);
  const amount = posAmount(input.amount);
  if (project.raised + amount > project.hardCap)
    throw httpError('Subscription exceeds remaining hard cap (' + round(project.hardCap - project.raised, 2) + ' USDT left)', 409);
  await debitAvailable(db, 'USDT', amount);
  project.raised = round(project.raised + amount, 2);
  project.participants = Number(project.participants || 0) + 1;
  const savedProject = await saveEntity(db, 'launchpadProjects', project);
  const subscription = await saveEntity(db, 'launchpadSubscriptions', {
    code: newCode('LPS'), projectCode: project.code, token: project.token,
    amountUsdt: amount, tokens: round(amount / project.price), status: 'subscribed',
    created_at: new Date().toISOString()
  });
  return { subscription, project: savedProject, demo: true, note: 'DEMO launchpad subscription recorded; no real tokens issued.' };
}
// ---- Copy trading (DEMO) ----
async function listCopyTrading(db) {
  if (db) await ensureDb(db);
  const [traders, follows] = await Promise.all([listEntity(db, 'copyTraders'), listEntity(db, 'copyFollows')]);
  return { traders, follows, demo: true, note: 'DEMO copy trading — fictional traders and simulated profit.' };
}
async function followTrader(db, input) {
  if (db) await ensureDb(db);
  const trader = await findEntity(db, 'copyTraders', input.traderId != null ? input.traderId : input.traderCode);
  if (!trader) throw httpError('Trader not found', 404);
  if (trader.status !== 'active') throw httpError('Trader is not active (status: ' + trader.status + ')', 409);
  const allocation = posAmount(input.allocation != null ? input.allocation : input.amount, 'allocation');
  await lockAvailable(db, 'USDT', allocation);
  trader.followers = Number(trader.followers || 0) + 1;
  await saveEntity(db, 'copyTraders', trader);
  const follow = await saveEntity(db, 'copyFollows', {
    code: newCode('COPY'), traderCode: trader.code, traderName: trader.name, allocation,
    status: 'active', started_at: new Date().toISOString(), ended_at: null, profit: 0
  });
  return { follow, trader, demo: true, note: 'DEMO copy-trading follow started; allocation locked in demo wallet.' };
}
async function unfollowTrader(db, idOrCode) {
  if (db) await ensureDb(db);
  const follow = await findEntity(db, 'copyFollows', idOrCode);
  if (!follow) throw httpError('Copy-trading follow not found', 404);
  if (follow.status !== 'active') throw httpError('Follow is not active (status: ' + follow.status + ')', 409);
  const trader = await findEntity(db, 'copyTraders', follow.traderCode);
  const roi30d = trader ? Number(trader.roi30d || 0) : 0;
  const profit = round(follow.allocation * roi30d / 100 * 0.1, 2); // simulated (demo)
  follow.profit = profit; follow.status = 'unfollowed'; follow.ended_at = new Date().toISOString();
  const saved = await saveEntity(db, 'copyFollows', follow);
  if (trader) { trader.followers = Math.max(0, Number(trader.followers || 0) - 1); await saveEntity(db, 'copyTraders', trader); }
  await unlockToAvailable(db, 'USDT', follow.allocation, Math.max(0, follow.allocation + profit));
  return { follow: saved, profit, demo: true, note: 'DEMO copy-trading follow ended; allocation + simulated profit returned.' };
}
// ---- Trading bots (DEMO) ----
async function listBots(db) {
  if (db) await ensureDb(db);
  return { bots: await listEntity(db, 'bots'), demo: true, note: 'DEMO trading bots — simulated only, no real orders are placed.' };
}
async function createBot(db, input, markets) {
  if (db) await ensureDb(db);
  const type = String(input.type || 'grid').toLowerCase();
  if (!['grid', 'dca'].includes(type)) throw httpError('type must be grid or dca');
  const coin = coinBySymbol(input.symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + (input.symbol || ''), 404);
  const investment = posAmount(input.investment != null ? input.investment : input.amount, 'investment');
  let params = input.params;
  if (typeof params === 'string') { try { params = JSON.parse(params); } catch (e) { params = {}; } }
  if (!params || typeof params !== 'object' || Array.isArray(params)) params = {};
  if (type === 'grid' && params.grids == null) params = { grids: 20, ...params };
  if (type === 'dca' && params.interval == null) params = { interval: 'daily', amount: round(investment / 30, 2), ...params };
  await lockAvailable(db, 'USDT', investment);
  const bot = await saveEntity(db, 'bots', {
    code: newCode('BOT'), type, symbol: symbolOf(coin), investment, status: 'running',
    params, profit: 0, startPrice: round(priceOf(markets, coin.base), 6),
    created_at: new Date().toISOString(), stopped_at: null
  });
  return { bot, demo: true, note: 'DEMO ' + type.toUpperCase() + ' bot started; investment locked in demo wallet. No real orders.' };
}
async function stopBot(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  const bot = await findEntity(db, 'bots', idOrCode);
  if (!bot) throw httpError('Bot not found', 404);
  if (bot.status !== 'running') throw httpError('Bot is not running (status: ' + bot.status + ')', 409);
  const coin = coinBySymbol(bot.symbol);
  const mark = coin ? priceOf(markets, coin.base) : 0;
  let profit = 0;
  if (mark > 0 && bot.startPrice > 0)
    profit = round(Math.max(-bot.investment, bot.investment * (mark / bot.startPrice - 1) * 0.5), 2); // simulated (demo)
  bot.profit = profit; bot.status = 'stopped'; bot.stopped_at = new Date().toISOString();
  const saved = await saveEntity(db, 'bots', bot);
  await unlockToAvailable(db, 'USDT', bot.investment, Math.max(0, bot.investment + profit));
  return { bot: saved, profit, demo: true, note: 'DEMO bot stopped; investment + simulated profit returned to demo wallet.' };
}
// ---- Referral (DEMO) ----
async function getReferralProfile(db) {
  if (!db) return { ...(mem.referralProfile || { code: 'LINNDEMO2026', commissionRate: 20 }) };
  await ensureDb(db);
  const r = await db.query('SELECT code,commission_rate FROM bin_referral_profile WHERE id=1');
  if (!r.rows.length) return { code: 'LINNDEMO2026', commissionRate: 20 };
  return { code: r.rows[0].code, commissionRate: Number(r.rows[0].commission_rate) };
}
async function saveReferralProfile(db, profile) {
  if (!db) { mem.referralProfile = { ...profile }; return profile; }
  await ensureDb(db);
  await db.query('INSERT INTO bin_referral_profile(id,code,commission_rate) VALUES(1,$1,$2) ON CONFLICT(id) DO UPDATE SET code=$1,commission_rate=$2', [profile.code, profile.commissionRate]);
  return profile;
}
async function getReferral(db) {
  if (db) await ensureDb(db);
  const [profile, referrals] = await Promise.all([getReferralProfile(db), listEntity(db, 'referrals')]);
  const referral = {
    code: profile.code,
    link: '/register?ref=' + encodeURIComponent(profile.code),
    stats: {
      totalReferrals: referrals.length,
      totalBonusUsdt: round(referrals.reduce((s, r) => s + Number(r.bonus || 0), 0), 2),
      commissionRate: profile.commissionRate
    },
    referrals, demo: true,
    note: 'DEMO referral program — fictional invites and bonus USDT.'
  };
  return { referral, ...referral };
}
async function inviteReferral(db, input) {
  if (db) await ensureDb(db);
  const name = String((input && input.name) || 'Demo Friend').trim().slice(0, 60) || 'Demo Friend';
  const entry = await saveEntity(db, 'referrals', {
    code: newCode('REF'), name, status: 'active', bonus: 10, joined_at: new Date().toISOString()
  });
  await creditAvailable(db, 'USDT', 10);
  const profile = await getReferral(db);
  return { referral: entry, referralProfile: profile.referral, bonus: 10, demo: true,
    note: 'DEMO referral added; 10 USDT demo bonus credited.' };
}
async function setReferralCode(db, input) {
  if (db) await ensureDb(db);
  const code = String((input && input.code) || '').trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,20}$/.test(code)) throw httpError('Referral code must be 3-20 characters: letters, numbers, - or _');
  const profile = await getReferralProfile(db);
  profile.code = code;
  await saveReferralProfile(db, profile);
  const full = await getReferral(db);
  return { referral: full.referral, code, link: full.referral.link, demo: true, note: 'DEMO referral code updated.' };
}
// ---- Options trading (DEMO): buy call/put, premium debited, cash-settled payoff ----
function optionIntrinsic(optionType, spot, strike) {
  return optionType === 'call' ? Math.max(0, spot - strike) : Math.max(0, strike - spot);
}
function enrichOption(p, markets) {
  const coin = coinBySymbol(p.symbol);
  const spotPrice = coin ? priceOf(markets, coin.base) : p.spotAtBuy;
  const intrinsicPerUnit = round(optionIntrinsic(p.optionType, spotPrice, p.strike), 6);
  const payoffIfSettledNow = round(intrinsicPerUnit * p.quantity, 2);
  const msLeft = new Date(p.expiresAt).getTime() - Date.now();
  return { ...p, spotPrice: round(spotPrice, 6), intrinsicPerUnit, payoffIfSettledNow,
    inTheMoney: intrinsicPerUnit > 0,
    daysToExpiry: round(Math.max(0, msLeft / 864e5), 2),
    unrealizedPnl: p.status === 'open' ? round(payoffIfSettledNow - p.premium, 2) : 0, demo: true };
}
async function settleOptionRecord(db, p, markets) {
  const coin = coinBySymbol(p.symbol);
  const spot = coin ? priceOf(markets, coin.base) : p.spotAtBuy;
  const payoff = round(optionIntrinsic(p.optionType, spot, p.strike) * p.quantity, 2);
  p.status = 'settled';
  p.outcome = payoff > 0 ? 'exercised' : 'expired-worthless';
  p.payoff = payoff;
  p.realizedPnl = round(payoff - p.premium, 2);
  p.settlePrice = round(spot, 6);
  p.settled_at = new Date().toISOString();
  const saved = await saveEntity(db, 'optionPositions', p);
  if (payoff > 0) await creditAvailable(db, 'USDT', payoff);
  return saved;
}
async function listOptions(db, markets) {
  if (db) await ensureDb(db);
  let positions = await listEntity(db, 'optionPositions');
  for (const p of positions) // auto-settle expired options at current spot (demo)
    if (p.status === 'open' && new Date(p.expiresAt).getTime() <= Date.now())
      await settleOptionRecord(db, p, markets);
  positions = (await listEntity(db, 'optionPositions')).map(p => enrichOption(p, markets));
  const open = positions.filter(p => p.status === 'open');
  const stats = {
    openCount: open.length,
    settledCount: positions.filter(p => p.status === 'settled').length,
    totalPremiumPaid: round(positions.reduce((s, p) => s + p.premium, 0), 2),
    totalPayoff: round(positions.reduce((s, p) => s + (p.payoff || 0), 0), 2),
    totalRealizedPnl: round(positions.reduce((s, p) => s + (p.realizedPnl || 0), 0), 2),
    totalUnrealizedPnl: round(open.reduce((s, p) => s + p.unrealizedPnl, 0), 2)
  };
  return { positions, stats, demo: true, note: 'DEMO options — fictional contracts, premium debited from demo USDT, cash-settled payoff. No real options trading.' };
}
async function buyOption(db, input, markets) {
  if (db) await ensureDb(db);
  const coin = coinBySymbol(input.symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + (input.symbol || ''), 404);
  const optionType = String(input.optionType || input.type || '').toLowerCase();
  if (!['call', 'put'].includes(optionType)) throw httpError('optionType must be call or put');
  const spot = priceOf(markets, coin.base);
  if (!(spot > 0)) throw httpError('No market price for ' + coin.base, 409);
  const strike = input.strike != null && Number(input.strike) > 0 ? round(Number(input.strike), 6) : round(spot, 2);
  const quantity = posAmount(input.quantity != null ? input.quantity : (input.amount != null ? input.amount : input.contracts), 'quantity');
  if (quantity * strike > 5000000) throw httpError('Demo option notional cap is 5,000,000 USDT', 409);
  let expiresAt, expiryDays;
  if (input.expiresAt || input.expiry) {
    const t = new Date(input.expiresAt || input.expiry).getTime();
    if (!(t > Date.now())) throw httpError('expiresAt must be in the future');
    expiresAt = new Date(t).toISOString();
    expiryDays = Math.max(1, Math.ceil((t - Date.now()) / 864e5));
  } else {
    expiryDays = Math.min(365, Math.max(1, Math.round(Number(input.expiryDays) || 30)));
    expiresAt = new Date(Date.now() + expiryDays * 864e5).toISOString();
  }
  // Demo premium model: intrinsic value + time value (2.5% of spot for 30 days, sqrt-scaled).
  const timeValuePerUnit = spot * 0.025 * Math.sqrt(expiryDays / 30);
  const premiumPerUnit = round(optionIntrinsic(optionType, spot, strike) + timeValuePerUnit, 6);
  const premium = round(premiumPerUnit * quantity, 2);
  if (!(premium > 0)) throw httpError('Option premium is too small — increase quantity', 409);
  await debitAvailable(db, 'USDT', premium);
  const position = await saveEntity(db, 'optionPositions', {
    code: newCode('OPT'), symbol: symbolOf(coin), optionType, strike, expiresAt,
    premium, premiumPerUnit, quantity, spotAtBuy: round(spot, 6), status: 'open', outcome: null,
    payoff: null, realizedPnl: null, settlePrice: null, created_at: new Date().toISOString(), settled_at: null
  });
  return { position: enrichOption(position, markets), option: enrichOption(position, markets), demo: true,
    note: 'DEMO option bought; premium debited from demo USDT. Settle any time (early exercise, demo) or it auto-settles at expiry.' };
}
async function settleOption(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  await listOptions(db, markets); // auto-settle expired first
  const p = await findEntity(db, 'optionPositions', idOrCode);
  if (!p) throw httpError('Option position not found', 404);
  if (p.status !== 'open') throw httpError('Option is not open (status: ' + p.status + ')', 409);
  const saved = await settleOptionRecord(db, p, markets);
  return { position: enrichOption(saved, markets), option: enrichOption(saved, markets), demo: true,
    note: saved.payoff > 0
      ? 'DEMO option exercised/settled; payoff credited to demo USDT.'
      : 'DEMO option settled worthless at current spot; premium is the maximum loss.' };
}
// ---- Margin trading (DEMO): collateral locked, borrowed funds, interest, long/short ----
const MARGIN_DAILY_RATE = 0.0005; // 0.05%/day on borrowed value (demo)
function marginInterest(p, nowMs) {
  if (p.status !== 'open') return p.interestPaid || 0;
  const days = Math.max(0, ((nowMs || Date.now()) - new Date(p.created_at).getTime()) / 864e5);
  return round(p.borrowedValueUsdt * (p.interestRateDaily || MARGIN_DAILY_RATE) * days, 2);
}
function enrichMargin(p, markets) {
  const coin = coinBySymbol(p.symbol);
  const markPrice = p.status === 'open' ? (coin ? priceOf(markets, coin.base) : p.entryPrice)
    : (p.closePrice != null ? p.closePrice : p.entryPrice);
  const grossPnl = p.side === 'long' ? p.quantity * (markPrice - p.entryPrice) : p.quantity * (p.entryPrice - markPrice);
  const interestAccrued = marginInterest(p);
  const equity = p.status === 'open' ? round(Math.max(0, p.collateral + grossPnl - interestAccrued), 2) : null;
  return { ...p, markPrice: round(markPrice, 6),
    unrealizedPnl: p.status === 'open' ? round(grossPnl - interestAccrued, 2) : 0,
    interestAccrued, equity,
    marginLevel: p.status === 'open' && p.borrowedValueUsdt > 0 ? round(equity / p.borrowedValueUsdt * 100, 2) : null,
    demo: true };
}
async function closeMarginRecord(db, p, markets, liquidated) {
  const coin = coinBySymbol(p.symbol);
  const mark = coin ? priceOf(markets, coin.base) : p.entryPrice;
  const grossPnl = p.side === 'long' ? p.quantity * (mark - p.entryPrice) : p.quantity * (p.entryPrice - mark);
  const interestPaid = marginInterest(p);
  const equity = liquidated ? 0 : Math.max(0, p.collateral + grossPnl - interestPaid);
  p.status = liquidated ? 'liquidated' : 'closed';
  p.closePrice = round(mark, 6);
  p.interestPaid = interestPaid;
  p.realizedPnl = round(equity - p.collateral, 2);
  p.closed_at = new Date().toISOString();
  const saved = await saveEntity(db, 'marginPositions', p);
  await unlockToAvailable(db, 'USDT', p.collateral, round(equity, 2));
  return saved;
}
async function listMargin(db, markets) {
  if (db) await ensureDb(db);
  let positions = await listEntity(db, 'marginPositions');
  for (const p of positions) {
    if (p.status !== 'open') continue;
    const coin = coinBySymbol(p.symbol);
    const mark = coin ? priceOf(markets, coin.base) : p.entryPrice;
    if (p.side === 'long' ? mark <= p.liquidationPrice : mark >= p.liquidationPrice)
      await closeMarginRecord(db, p, markets, true);
  }
  positions = (await listEntity(db, 'marginPositions')).map(p => enrichMargin(p, markets));
  const open = positions.filter(p => p.status === 'open');
  const stats = {
    openCount: open.length,
    closedCount: positions.filter(p => p.status === 'closed').length,
    liquidatedCount: positions.filter(p => p.status === 'liquidated').length,
    totalCollateral: round(open.reduce((s, p) => s + p.collateral, 0), 2),
    totalBorrowedUsdtValue: round(open.reduce((s, p) => s + p.borrowedValueUsdt, 0), 2),
    totalUnrealizedPnl: round(open.reduce((s, p) => s + p.unrealizedPnl, 0), 2),
    totalRealizedPnl: round(positions.reduce((s, p) => s + (p.realizedPnl || 0), 0), 2),
    totalInterestAccrued: round(open.reduce((s, p) => s + p.interestAccrued, 0), 2)
  };
  return { positions, stats, interestRateDaily: MARGIN_DAILY_RATE, demo: true,
    note: 'DEMO margin trading — collateral locked in demo wallet, borrowed funds are fictional, interest 0.05%/day on borrowed value.' };
}
async function openMargin(db, input, markets) {
  if (db) await ensureDb(db);
  const coin = coinBySymbol(input.symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + (input.symbol || ''), 404);
  const side = String(input.side || '').toLowerCase();
  if (!['long', 'short'].includes(side)) throw httpError('side must be long or short');
  const leverage = Math.round(Number(input.leverage) || 3);
  if (!(leverage >= 1 && leverage <= 10)) throw httpError('leverage must be between 1 and 10 for demo margin');
  const collateral = posAmount(input.collateral != null ? input.collateral : (input.margin != null ? input.margin : input.amount), 'collateral');
  const entryPrice = priceOf(markets, coin.base);
  if (!(entryPrice > 0)) throw httpError('No market price for ' + coin.base, 409);
  await lockAvailable(db, 'USDT', collateral);
  const notional = collateral * leverage;
  const borrowedValueUsdt = round(collateral * (leverage - 1), 2);
  const quantity = round(notional / entryPrice);
  const position = await saveEntity(db, 'marginPositions', {
    code: newCode('MAR'), symbol: symbolOf(coin), side, leverage, collateral,
    borrowedAsset: side === 'long' ? 'USDT' : coin.base,
    borrowedAmount: side === 'long' ? borrowedValueUsdt : quantity,
    borrowedValueUsdt, quantity, entryPrice: round(entryPrice, 6),
    liquidationPrice: round(side === 'long' ? entryPrice * (1 - 1 / leverage) : entryPrice * (1 + 1 / leverage), 6),
    interestRateDaily: MARGIN_DAILY_RATE, status: 'open',
    created_at: new Date().toISOString(), closed_at: null, closePrice: null, realizedPnl: null, interestPaid: null
  });
  return { position: enrichMargin(position, markets), demo: true,
    note: 'DEMO margin position opened; collateral locked, ' + position.borrowedAsset + ' borrowed (fictional).' };
}
async function closeMargin(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  await listMargin(db, markets); // liquidation check first
  const p = await findEntity(db, 'marginPositions', idOrCode);
  if (!p) throw httpError('Margin position not found', 404);
  if (p.status !== 'open') throw httpError('Margin position is not open (status: ' + p.status + ')', 409);
  const saved = await closeMarginRecord(db, p, markets, false);
  return { position: enrichMargin(saved, markets), demo: true,
    note: 'DEMO margin position closed; borrowed funds + interest repaid (simulated), remaining equity returned to demo wallet.' };
}
// ---- Crypto loans (DEMO): collateral locked, borrow credited, LTV/health, repay ----
const LOAN_PRODUCTS = [
  { borrowAsset: 'USDT', apr: 6, maxLtv: 65, liquidationLtv: 85 },
  { borrowAsset: 'BTC', apr: 3.5, maxLtv: 65, liquidationLtv: 85 },
  { borrowAsset: 'ETH', apr: 4.5, maxLtv: 65, liquidationLtv: 85 },
  { borrowAsset: 'BNB', apr: 5, maxLtv: 60, liquidationLtv: 80 },
  { borrowAsset: 'SOL', apr: 7, maxLtv: 60, liquidationLtv: 80 }
];
function loanAccruedInterest(p, nowMs) {
  if (p.status !== 'active') return 0;
  const years = Math.max(0, ((nowMs || Date.now()) - new Date(p.lastInterestAt || p.created_at).getTime()) / (365 * 864e5));
  return round((p.accruedInterest || 0) + p.outstanding * p.apr / 100 * years);
}
function enrichLoan(p, markets) {
  const collateralValueUsd = round(p.collateralAmount * priceOf(markets, p.collateralAsset), 2);
  const accruedInterest = loanAccruedInterest(p);
  const debtAmount = round(p.outstanding + accruedInterest);
  const debtValueUsd = round(debtAmount * priceOf(markets, p.borrowAsset), 2);
  const ltv = collateralValueUsd > 0 ? round(debtValueUsd / collateralValueUsd * 100, 2) : null;
  return { ...p, accruedInterest, debtAmount, collateralValueUsd, debtValueUsd, ltv,
    healthFactor: debtValueUsd > 0 ? round(collateralValueUsd * p.liquidationLtv / 100 / debtValueUsd, 4) : null,
    demo: true };
}
async function listLoans(db, markets) {
  if (db) await ensureDb(db);
  const loans = (await listEntity(db, 'loans')).map(p => enrichLoan(p, markets));
  const active = loans.filter(p => p.status === 'active');
  const stats = {
    activeCount: active.length,
    repaidCount: loans.filter(p => p.status === 'repaid').length,
    totalBorrowedUsdtValue: round(active.reduce((s, p) => s + p.debtValueUsd, 0), 2),
    totalCollateralUsdtValue: round(active.reduce((s, p) => s + p.collateralValueUsd, 0), 2),
    averageLtv: active.length ? round(active.reduce((s, p) => s + (p.ltv || 0), 0) / active.length, 2) : 0
  };
  return { loans, products: LOAN_PRODUCTS.map(p => ({ ...p })), stats, demo: true,
    note: 'DEMO crypto loans — collateral locked in demo wallet, borrowed funds fictional, interest accrues at the stated APR.' };
}
async function borrowLoan(db, input, markets) {
  if (db) await ensureDb(db);
  const borrowAsset = validAsset(input.borrowAsset || 'USDT');
  const product = LOAN_PRODUCTS.find(p => p.borrowAsset === borrowAsset);
  if (!product) throw httpError('No demo loan product for ' + borrowAsset + ' (available: ' + LOAN_PRODUCTS.map(p => p.borrowAsset).join(', ') + ')', 404);
  const collateralAsset = validAsset(input.collateralAsset || (borrowAsset === 'BTC' ? 'USDT' : 'BTC'));
  if (collateralAsset === borrowAsset) throw httpError('collateralAsset must differ from borrowAsset');
  const borrowAmount = posAmount(input.borrowAmount != null ? input.borrowAmount : input.amount, 'borrowAmount');
  const collateralAmount = posAmount(input.collateralAmount, 'collateralAmount');
  const borrowValue = borrowAmount * priceOf(markets, borrowAsset);
  const collateralValue = collateralAmount * priceOf(markets, collateralAsset);
  if (!(borrowValue > 0) || !(collateralValue > 0)) throw httpError('No market price for loan assets', 409);
  const ltv = borrowValue / collateralValue * 100;
  if (ltv > product.maxLtv)
    throw httpError('LTV ' + round(ltv, 2) + '% exceeds demo maximum ' + product.maxLtv + '% — add collateral or borrow less', 409);
  await lockAvailable(db, collateralAsset, collateralAmount);
  await creditAvailable(db, borrowAsset, borrowAmount);
  const nowIso = new Date().toISOString();
  const loan = await saveEntity(db, 'loans', {
    code: newCode('LOAN'), borrowAsset, borrowAmount, outstanding: borrowAmount,
    collateralAsset, collateralAmount, apr: product.apr, maxLtv: product.maxLtv,
    liquidationLtv: product.liquidationLtv, ltvAtOpen: round(ltv, 2),
    accruedInterest: 0, repaidAmount: 0, status: 'active',
    created_at: nowIso, lastInterestAt: nowIso, repaid_at: null
  });
  return { loan: enrichLoan(loan, markets), demo: true,
    note: 'DEMO loan opened; collateral locked and borrowed ' + borrowAsset + ' credited (fictional).' };
}
async function repayLoan(db, input, markets) {
  if (db) await ensureDb(db);
  const p = await findEntity(db, 'loans', input.id != null ? input.id : input.code);
  if (!p) throw httpError('Loan not found', 404);
  if (p.status !== 'active') throw httpError('Loan is not active (status: ' + p.status + ')', 409);
  const accrued = loanAccruedInterest(p);
  const debt = round(p.outstanding + accrued);
  let amount = input.amount != null && Number(input.amount) > 0 ? round(Number(input.amount)) : debt;
  if (amount > debt) amount = debt;
  if (!(amount > 0)) throw httpError('A positive repay amount is required');
  await debitAvailable(db, p.borrowAsset, amount);
  const interestPart = Math.min(amount, accrued);
  const principalPart = round(amount - interestPart);
  p.accruedInterest = round(accrued - interestPart);
  p.outstanding = round(p.outstanding - principalPart);
  p.repaidAmount = round((p.repaidAmount || 0) + amount);
  p.lastInterestAt = new Date().toISOString();
  const fullyRepaid = p.outstanding <= 0 && p.accruedInterest <= 0;
  if (fullyRepaid) { p.status = 'repaid'; p.repaid_at = new Date().toISOString(); p.outstanding = 0; p.accruedInterest = 0; }
  const saved = await saveEntity(db, 'loans', p);
  if (fullyRepaid) await unlockToAvailable(db, p.collateralAsset, p.collateralAmount, p.collateralAmount);
  return { loan: enrichLoan(saved, markets), repaidNow: amount, fullyRepaid, demo: true,
    note: fullyRepaid
      ? 'DEMO loan fully repaid (principal + interest); collateral unlocked back to available balance.'
      : 'DEMO partial repayment applied (interest first, then principal); collateral stays locked.' };
}
// ---- Binance Pay / Card (DEMO): pay merchants, freeze/unfreeze, limits ----
const PAY_MERCHANTS = [
  { name: 'Demo Coffee House', category: 'Food & drink (demo)' },
  { name: 'Demo Online Store', category: 'Shopping (demo)' },
  { name: 'Demo Grocery Mart', category: 'Groceries (demo)' },
  { name: 'Demo Travel Booking', category: 'Travel (demo)' },
  { name: 'Demo Streaming Service', category: 'Subscriptions (demo)' }
];
async function getPayCardRecord(db) {
  if (db) await ensureDb(db);
  const cards = await listEntity(db, 'payCards');
  if (cards.length) return cards[0];
  return saveEntity(db, 'payCards', {
    code: newCode('CARD'), label: 'Linn Binance Card (DEMO)', last4: '2026', network: 'DEMO',
    status: 'active', dailyLimit: 2000, monthlyLimit: 20000, created_at: new Date().toISOString()
  });
}
function enrichCard(card, transactions) {
  const now = new Date();
  const sameDay = t => { const d = new Date(t.created_at); return d.getUTCFullYear() === now.getUTCFullYear() && d.getUTCMonth() === now.getUTCMonth() && d.getUTCDate() === now.getUTCDate(); };
  const sameMonth = t => { const d = new Date(t.created_at); return d.getUTCFullYear() === now.getUTCFullYear() && d.getUTCMonth() === now.getUTCMonth(); };
  const cardTx = transactions.filter(t => t.method === 'card');
  const spentTodayUsdt = round(cardTx.filter(sameDay).reduce((s, t) => s + t.amountUsdt, 0), 2);
  const spentThisMonthUsdt = round(cardTx.filter(sameMonth).reduce((s, t) => s + t.amountUsdt, 0), 2);
  return { ...card, frozen: card.status === 'frozen', spentTodayUsdt, spentThisMonthUsdt,
    remainingDailyLimitUsdt: round(Math.max(0, card.dailyLimit - spentTodayUsdt), 2),
    remainingMonthlyLimitUsdt: round(Math.max(0, card.monthlyLimit - spentThisMonthUsdt), 2), demo: true };
}
async function listPay(db) {
  if (db) await ensureDb(db);
  const [card, transactions] = await Promise.all([getPayCardRecord(db), listEntity(db, 'payTransactions')]);
  const stats = {
    transactionCount: transactions.length,
    totalSpentUsdt: round(transactions.reduce((s, t) => s + t.amountUsdt, 0), 2),
    cardSpentTodayUsdt: enrichCard(card, transactions).spentTodayUsdt
  };
  return { card: enrichCard(card, transactions), transactions, merchants: PAY_MERCHANTS.map(m => ({ ...m })), stats,
    demo: true, note: 'DEMO Binance Pay/Card — fictional card and payments, no real money moves.' };
}
async function payMerchant(db, input, markets) {
  if (db) await ensureDb(db);
  const merchant = String(input.merchant || 'Demo Merchant').trim().slice(0, 80) || 'Demo Merchant';
  const asset = validAsset(input.asset || 'USDT');
  const amount = posAmount(input.amount);
  const method = String(input.method || 'pay').toLowerCase();
  if (!['pay', 'card'].includes(method)) throw httpError('method must be pay or card');
  const amountUsdt = round(amount * priceOf(markets, asset), 2);
  if (method === 'card') {
    const card = await getPayCardRecord(db);
    if (card.status === 'frozen') throw httpError('Demo card is frozen — unfreeze it before paying', 409);
    const enriched = enrichCard(card, await listEntity(db, 'payTransactions'));
    if (enriched.spentTodayUsdt + amountUsdt > card.dailyLimit)
      throw httpError('Demo card daily limit exceeded (' + card.dailyLimit + ' USDT/day, spent today ' + enriched.spentTodayUsdt + ')', 409);
    if (enriched.spentThisMonthUsdt + amountUsdt > card.monthlyLimit)
      throw httpError('Demo card monthly limit exceeded (' + card.monthlyLimit + ' USDT/month, spent this month ' + enriched.spentThisMonthUsdt + ')', 409);
  }
  await debitAvailable(db, asset, amount);
  const transaction = await saveEntity(db, 'payTransactions', {
    code: newCode('PAY'), merchant, asset, amount, amountUsdt, method,
    status: 'completed (demo)',
    note: String(input.note || ('DEMO ' + (method === 'card' ? 'card' : 'Binance Pay') + ' payment — no real money moved.')).slice(0, 200),
    created_at: new Date().toISOString()
  });
  const pay = await listPay(db);
  return { transaction, card: pay.card, demo: true,
    note: 'DEMO payment to ' + merchant + ' completed from demo wallet. No real money moved.' };
}
async function updateCard(db, input) {
  if (db) await ensureDb(db);
  const card = await getPayCardRecord(db);
  const action = String(input.action || '').toLowerCase();
  if (action === 'freeze' || input.frozen === true || String(input.status || '').toLowerCase() === 'frozen') card.status = 'frozen';
  else if (action === 'unfreeze' || input.frozen === false || String(input.status || '').toLowerCase() === 'active') card.status = 'active';
  else if (input.status != null || action) throw httpError('status/action must be freeze/frozen or unfreeze/active');
  if (input.dailyLimit != null) {
    const v = Number(input.dailyLimit);
    if (!(v > 0) || v > 1000000) throw httpError('dailyLimit must be between 0 and 1,000,000 USDT (demo)');
    card.dailyLimit = round(v, 2);
  }
  if (input.monthlyLimit != null) {
    const v = Number(input.monthlyLimit);
    if (!(v > 0) || v > 10000000) throw httpError('monthlyLimit must be between 0 and 10,000,000 USDT (demo)');
    card.monthlyLimit = round(v, 2);
  }
  if (card.monthlyLimit < card.dailyLimit) throw httpError('monthlyLimit must be >= dailyLimit');
  const saved = await saveEntity(db, 'payCards', card);
  const transactions = await listEntity(db, 'payTransactions');
  return { card: enrichCard(saved, transactions), demo: true,
    note: 'DEMO card updated (status: ' + saved.status + ', daily limit ' + saved.dailyLimit + ' USDT, monthly limit ' + saved.monthlyLimit + ' USDT).' };
}
// ---- Web3 wallet (DEMO): per-network addresses, simulated send/receive, dApps ----
const WEB3_DAPPS = [
  { name: 'DemoSwap DEX', category: 'DEX (demo)', network: 'BNB Smart Chain (demo)', description: 'Fictional decentralised exchange for layout/demo purposes. No real swaps.' },
  { name: 'DemoLend Protocol', category: 'Lending (demo)', network: 'Ethereum (demo)', description: 'Fictional lending dApp. No real deposits or borrowing on-chain.' },
  { name: 'DemoNFT Gallery', category: 'NFT (demo)', network: 'Ethereum (demo)', description: 'Fictional NFT gallery dApp. No real NFTs.' },
  { name: 'DemoYield Farm', category: 'Yield (demo)', network: 'BNB Smart Chain (demo)', description: 'Fictional yield-farming dApp. Simulated APY only.' },
  { name: 'DemoBridge', category: 'Bridge (demo)', network: 'Solana (demo)', description: 'Fictional cross-chain bridge. Nothing is bridged.' },
  { name: 'DemoGameFi Arena', category: 'Gaming (demo)', network: 'Solana (demo)', description: 'Fictional GameFi dApp for demo purposes.' }
];
async function listWeb3(db, markets) {
  if (db) await ensureDb(db);
  const [walletsRaw, transactions] = await Promise.all([listEntity(db, 'web3Wallets'), listEntity(db, 'web3Transactions')]);
  const wallets = walletsRaw.map(w => ({ ...w, balanceUsd: round(w.balance * priceOf(markets, w.asset), 2), demo: true }));
  return { wallets, transactions, dapps: WEB3_DAPPS.map(d => ({ ...d })),
    totalBalanceUsd: round(wallets.reduce((s, w) => s + w.balanceUsd, 0), 2), demo: true,
    note: 'DEMO Web3 wallet — fictional addresses and balances, simulated transfers, no blockchain is touched.' };
}
async function findWeb3Wallet(db, input) {
  const wallets = await listEntity(db, 'web3Wallets');
  const key = input.walletId != null ? input.walletId : (input.walletCode || input.code || input.network || input.asset);
  if (key == null || key === '') return wallets[0] || null;
  const k = String(key).toLowerCase();
  return wallets.find(w => String(w.id) === String(key) || w.code === String(key) ||
    w.network.toLowerCase() === k || w.network.toLowerCase().includes(k) || w.asset.toLowerCase() === k) || null;
}
async function web3Send(db, input, markets) {
  if (db) await ensureDb(db);
  const wallet = await findWeb3Wallet(db, input);
  if (!wallet) throw httpError('Web3 wallet not found for network/asset: ' + (input.network || input.asset || ''), 404);
  const amount = posAmount(input.amount);
  const toAddress = String(input.toAddress || input.address || input.counterparty || '').trim();
  if (toAddress.length < 6) throw httpError('A destination address is required (demo — use any fictional address)');
  if (wallet.balance < amount)
    throw httpError('Insufficient demo Web3 ' + wallet.asset + ' on ' + wallet.network + ': available ' + round(wallet.balance), 409);
  wallet.balance = round(wallet.balance - amount);
  const savedWallet = await saveEntity(db, 'web3Wallets', wallet);
  const transaction = await saveEntity(db, 'web3Transactions', {
    code: newCode('W3TX'), network: wallet.network, direction: 'send', asset: wallet.asset, amount,
    counterparty: toAddress.slice(0, 120), status: 'completed (demo)',
    txHash: 'DEMO-0x' + crypto.randomBytes(16).toString('hex'), created_at: new Date().toISOString()
  });
  return { transaction, wallet: { ...savedWallet, balanceUsd: round(savedWallet.balance * priceOf(markets, savedWallet.asset), 2), demo: true },
    demo: true, note: 'DEMO Web3 send simulated on ' + wallet.network + '. No blockchain transaction occurred.' };
}
async function web3Receive(db, input, markets) {
  if (db) await ensureDb(db);
  const wallet = await findWeb3Wallet(db, input);
  if (!wallet) throw httpError('Web3 wallet not found for network/asset: ' + (input.network || input.asset || ''), 404);
  const amount = posAmount(input.amount);
  const fromAddress = String(input.fromAddress || input.address || input.counterparty || 'DEMO faucet (fictional)').trim().slice(0, 120);
  wallet.balance = round(wallet.balance + amount);
  const savedWallet = await saveEntity(db, 'web3Wallets', wallet);
  const transaction = await saveEntity(db, 'web3Transactions', {
    code: newCode('W3TX'), network: wallet.network, direction: 'receive', asset: wallet.asset, amount,
    counterparty: fromAddress, status: 'completed (demo)',
    txHash: 'DEMO-0x' + crypto.randomBytes(16).toString('hex'), created_at: new Date().toISOString()
  });
  return { transaction, wallet: { ...savedWallet, balanceUsd: round(savedWallet.balance * priceOf(markets, savedWallet.asset), 2), demo: true },
    demo: true, note: 'DEMO Web3 receive simulated on ' + wallet.network + '. No blockchain transaction occurred.' };
}
// ---- Academy Learn & Earn (DEMO): lessons, quiz grading, reward credited once ----
function academyLessonOut(lesson, progress) {
  const p = progress || null;
  return {
    id: lesson.id, code: lesson.code, title: lesson.title, description: lesson.description,
    rewardAsset: lesson.rewardAsset, rewardAmount: lesson.rewardAmount,
    questions: (lesson.questions || []).map(q => ({ question: q.question, options: q.options })),
    questionCount: (lesson.questions || []).length,
    completed: !!(p && p.passed), passed: !!(p && p.passed),
    score: p ? p.score : null, totalQuestions: p ? p.totalQuestions : (lesson.questions || []).length,
    rewardClaimed: !!(p && p.rewardClaimed), completed_at: p ? p.completed_at : null, demo: true
  };
}
async function listAcademy(db) {
  if (db) await ensureDb(db);
  const [lessonsRaw, progress] = await Promise.all([listEntity(db, 'academyLessons'), listEntity(db, 'academyProgress')]);
  const lessons = lessonsRaw.map(l => academyLessonOut(l, progress.find(p => p.lessonCode === l.code)));
  const stats = {
    totalLessons: lessons.length,
    completedCount: lessons.filter(l => l.completed).length,
    totalRewardsEarned: round(progress.filter(p => p.rewardClaimed).reduce((s, p) => s + p.rewardAmount, 0), 2),
    rewardAsset: 'USDT'
  };
  return { lessons, progress, stats, demo: true,
    note: 'DEMO Academy Learn & Earn — fictional lessons; quiz rewards are demo USDT credited once per lesson.' };
}
async function completeQuiz(db, input) {
  if (db) await ensureDb(db);
  const lesson = await findEntity(db, 'academyLessons',
    input.lessonId != null ? input.lessonId : (input.lessonCode != null ? input.lessonCode : input.id != null ? input.id : input.code));
  if (!lesson) throw httpError('Academy lesson not found', 404);
  let answers = input.answers;
  if (typeof answers === 'string') { try { answers = JSON.parse(answers); } catch (e) { answers = answers.split(','); } }
  if (answers && !Array.isArray(answers) && typeof answers === 'object')
    answers = Object.keys(answers).sort((a, b) => Number(a) - Number(b)).map(k => answers[k]);
  if (!Array.isArray(answers) || !answers.length) throw httpError('answers array is required (option index per question)');
  const questions = lesson.questions || [];
  let score = 0;
  questions.forEach((q, i) => {
    const a = answers[i];
    const idx = typeof a === 'number' || /^\d+$/.test(String(a == null ? '' : a).trim())
      ? Number(a) : (q.options || []).indexOf(String(a));
    if (idx === q.correctIndex) score++;
  });
  const totalQuestions = questions.length;
  const passed = totalQuestions > 0 && score / totalQuestions >= 2 / 3;
  const existing = (await listEntity(db, 'academyProgress')).find(p => p.lessonCode === lesson.code) || null;
  const rewardCredited = !!(passed && !(existing && existing.rewardClaimed));
  if (rewardCredited) await creditAvailable(db, lesson.rewardAsset, lesson.rewardAmount);
  const progress = await saveEntity(db, 'academyProgress', {
    code: existing ? existing.code : newCode('QUIZ'), lessonCode: lesson.code,
    score, totalQuestions, passed: passed || !!(existing && existing.passed),
    rewardClaimed: rewardCredited || !!(existing && existing.rewardClaimed),
    rewardAsset: lesson.rewardAsset, rewardAmount: lesson.rewardAmount,
    completed_at: passed ? new Date().toISOString() : (existing ? existing.completed_at : null)
  });
  return { lesson: academyLessonOut(lesson, progress), progress, score, totalQuestions, passed,
    rewardCredited, rewardAmount: rewardCredited ? lesson.rewardAmount : 0, rewardAsset: lesson.rewardAsset,
    alreadyClaimed: !!(existing && existing.rewardClaimed), demo: true,
    note: rewardCredited
      ? 'Quiz passed — ' + lesson.rewardAmount + ' demo ' + lesson.rewardAsset + ' reward credited (once per lesson).'
      : passed
        ? 'Quiz passed — reward was already claimed for this lesson, so it is not credited again.'
        : 'Quiz not passed yet (need at least 2/3 correct) — no reward credited. Try again.' };
}
// ---- VIP tiers (DEMO): computed from demo trading volume ----
const VIP_TIERS = [
  { tier: 'Regular', level: 0, minVolumeUsd: 0, makerFeeRate: 0.001, takerFeeRate: 0.001 },
  { tier: 'VIP 1', level: 1, minVolumeUsd: 10000, makerFeeRate: 0.0009, takerFeeRate: 0.001 },
  { tier: 'VIP 2', level: 2, minVolumeUsd: 50000, makerFeeRate: 0.0008, takerFeeRate: 0.0009 },
  { tier: 'VIP 3', level: 3, minVolumeUsd: 100000, makerFeeRate: 0.0007, takerFeeRate: 0.0008 },
  { tier: 'VIP 4', level: 4, minVolumeUsd: 250000, makerFeeRate: 0.0006, takerFeeRate: 0.0007 },
  { tier: 'VIP 5', level: 5, minVolumeUsd: 500000, makerFeeRate: 0.0005, takerFeeRate: 0.0006 },
  { tier: 'VIP 6', level: 6, minVolumeUsd: 1000000, makerFeeRate: 0.0004, takerFeeRate: 0.0005 },
  { tier: 'VIP 7', level: 7, minVolumeUsd: 5000000, makerFeeRate: 0.0003, takerFeeRate: 0.0004 },
  { tier: 'VIP 8', level: 8, minVolumeUsd: 10000000, makerFeeRate: 0.0002, takerFeeRate: 0.0003 },
  { tier: 'VIP 9', level: 9, minVolumeUsd: 50000000, makerFeeRate: 0.0001, takerFeeRate: 0.0002 }
];
async function getVip(db) {
  if (db) await ensureDb(db);
  const [trades, orders, futures, margin, options] = await Promise.all([
    listTrades(db, { limit: 500 }), listOrders(db, { limit: 500 }),
    listEntity(db, 'futuresPositions'), listEntity(db, 'marginPositions'), listEntity(db, 'optionPositions')
  ]);
  const volumeBreakdown = {
    spotTradeVolumeUsd: round(trades.reduce((s, t) => s + Number(t.total || 0), 0), 2),
    filledOrderVolumeUsd: round(orders.filter(o => o.status === 'filled').reduce((s, o) => s + Number(o.total || 0), 0), 2),
    futuresVolumeUsd: round(futures.reduce((s, p) => s + p.margin * p.leverage, 0), 2),
    marginVolumeUsd: round(margin.reduce((s, p) => s + p.collateral * p.leverage, 0), 2),
    optionsNotionalUsd: round(options.reduce((s, p) => s + p.quantity * p.strike, 0), 2)
  };
  // Filled-order volume duplicates spot trades, so it is shown for reference only.
  const totalVolumeUsd = round(volumeBreakdown.spotTradeVolumeUsd + volumeBreakdown.futuresVolumeUsd +
    volumeBreakdown.marginVolumeUsd + volumeBreakdown.optionsNotionalUsd, 2);
  let current = VIP_TIERS[0];
  for (const t of VIP_TIERS) if (totalVolumeUsd >= t.minVolumeUsd) current = t;
  const next = VIP_TIERS.find(t => t.minVolumeUsd > totalVolumeUsd) || null;
  const progressPercent = next
    ? round(Math.min(100, Math.max(0, (totalVolumeUsd - current.minVolumeUsd) / (next.minVolumeUsd - current.minVolumeUsd) * 100)), 2)
    : 100;
  return {
    currentTier: { ...current }, nextTier: next ? { ...next } : null,
    tiers: VIP_TIERS.map(t => ({ ...t, reached: totalVolumeUsd >= t.minVolumeUsd, current: t.tier === current.tier })),
    totalVolumeUsd, volumeBreakdown, progressPercent,
    volumeToNextTierUsd: next ? round(next.minVolumeUsd - totalVolumeUsd, 2) : 0,
    feeRate: current.takerFeeRate, makerFeeRate: current.makerFeeRate, takerFeeRate: current.takerFeeRate,
    demo: true, note: 'DEMO VIP program — tier computed from fictional demo trading volume (spot trades + futures/margin notional + options notional).'
  };
}
// ---- API keys management (DEMO): secret shown once, masked thereafter, never real ----
const API_KEY_PERMISSIONS = ['read', 'trade', 'withdraw'];
function apiKeyOut(k) {
  const { secretHash, ...rest } = k; // hash never leaves the server
  return { ...rest, secretMasked: k.secretMasked, demo: true };
}
async function listApiKeys(db) {
  if (db) await ensureDb(db);
  const keys = (await listEntity(db, 'apiKeys')).map(apiKeyOut);
  return { keys, stats: {
    activeCount: keys.filter(k => k.status === 'active').length,
    revokedCount: keys.filter(k => k.status === 'revoked').length
  }, demo: true, note: 'DEMO API keys — fictional, cannot access any real account. Secrets are shown once at creation and masked thereafter.' };
}
async function createApiKey(db, input) {
  if (db) await ensureDb(db);
  const name = String(input.name || 'Demo API Key').trim().slice(0, 60) || 'Demo API Key';
  let permissions = input.permissions;
  if (typeof permissions === 'string') permissions = permissions.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!Array.isArray(permissions) || !permissions.length) permissions = ['read'];
  permissions = [...new Set(permissions.map(p => String(p).toLowerCase()))];
  const bad = permissions.filter(p => !API_KEY_PERMISSIONS.includes(p));
  if (bad.length) throw httpError('Unknown permissions: ' + bad.join(', ') + ' (allowed: ' + API_KEY_PERMISSIONS.join(', ') + ')');
  const secret = 'demo_secret_' + crypto.randomBytes(24).toString('hex');
  const record = await saveEntity(db, 'apiKeys', {
    code: newCode('KEY'), name,
    apiKey: 'DEMO-' + crypto.randomBytes(16).toString('hex').toUpperCase(),
    secretHash: crypto.createHash('sha256').update(secret).digest('hex'),
    secretMasked: secret.slice(0, 12) + '••••••' + secret.slice(-4),
    permissions, status: 'active', created_at: new Date().toISOString(), lastUsedAt: null, revoked_at: null
  });
  return { apiKey: { ...apiKeyOut(record), secret, secretShownOnce: true }, secret, secretShownOnce: true, demo: true,
    note: 'DEMO API key created. Copy the secret now — it is shown once only and masked in all lists. This key is fictional and cannot access any real account.' };
}
async function revokeApiKey(db, idOrCode) {
  if (db) await ensureDb(db);
  const k = await findEntity(db, 'apiKeys', idOrCode);
  if (!k) throw httpError('API key not found', 404);
  if (k.status === 'revoked') throw httpError('API key is already revoked', 409);
  k.status = 'revoked'; k.revoked_at = new Date().toISOString();
  const saved = await saveEntity(db, 'apiKeys', k);
  return { apiKey: apiKeyOut(saved), demo: true, note: 'DEMO API key revoked.' };
}
// ---- Sub-accounts (DEMO): create, balances, transfer main <-> sub ----
function enrichSubAccount(a, markets) {
  const balances = {};
  for (const [asset, amount] of Object.entries(a.balances || {})) balances[asset] = round(Number(amount) || 0);
  const assets = Object.entries(balances).map(([asset, amount]) => ({
    asset, amount, valueUsd: round(amount * priceOf(markets, asset), 2)
  })).sort((x, y) => y.valueUsd - x.valueUsd);
  return { ...a, balances, assets, totalUsd: round(assets.reduce((s, x) => s + x.valueUsd, 0), 2), demo: true };
}
async function listSubAccounts(db, markets) {
  if (db) await ensureDb(db);
  const accounts = (await listEntity(db, 'subAccounts')).map(a => enrichSubAccount(a, markets));
  return { accounts, stats: {
    count: accounts.length,
    totalUsd: round(accounts.reduce((s, a) => s + a.totalUsd, 0), 2)
  }, demo: true, note: 'DEMO sub-accounts — fictional balances; transfers move demo funds between main wallet and sub-account.' };
}
async function createSubAccount(db, input, markets) {
  if (db) await ensureDb(db);
  const name = String(input.name || '').trim().slice(0, 60);
  if (!name) throw httpError('Sub-account name is required');
  const email = String(input.email || '').trim().slice(0, 120);
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw httpError('A valid email is required (demo — any fictional address)');
  const account = await saveEntity(db, 'subAccounts', {
    code: newCode('SUB'), name, email: email || null, status: 'active',
    balances: { USDT: 0 }, created_at: new Date().toISOString()
  });
  return { subAccount: enrichSubAccount(account, markets), account: enrichSubAccount(account, markets), demo: true,
    note: 'DEMO sub-account created with zero balance; transfer demo funds from the main wallet to fund it.' };
}
async function transferSubAccount(db, input, markets) {
  if (db) await ensureDb(db);
  const account = await findEntity(db, 'subAccounts',
    input.subAccountId != null ? input.subAccountId : (input.subAccountCode != null ? input.subAccountCode :
      input.accountId != null ? input.accountId : (input.id != null ? input.id : input.code)));
  if (!account) throw httpError('Sub-account not found', 404);
  if (account.status !== 'active') throw httpError('Sub-account is not active (status: ' + account.status + ')', 409);
  const asset = validAsset(input.asset || 'USDT');
  const amount = posAmount(input.amount);
  const rawDir = String(input.direction || 'main_to_sub').toLowerCase().replace(/[\s-]/g, '_');
  const toSub = ['main_to_sub', 'to_sub', 'deposit', 'main2sub'].includes(rawDir);
  const toMain = ['sub_to_main', 'to_main', 'withdraw', 'sub2main'].includes(rawDir);
  if (!toSub && !toMain) throw httpError('direction must be main_to_sub or sub_to_main');
  account.balances = { ...(account.balances || {}) };
  if (toSub) {
    await debitAvailable(db, asset, amount);
    account.balances[asset] = round((Number(account.balances[asset]) || 0) + amount);
  } else {
    const subBal = Number(account.balances[asset]) || 0;
    if (subBal < amount)
      throw httpError('Insufficient demo ' + asset + ' in sub-account: available ' + round(subBal), 409);
    account.balances[asset] = round(subBal - amount);
    await creditAvailable(db, asset, amount);
  }
  const saved = await saveEntity(db, 'subAccounts', account);
  return { subAccount: enrichSubAccount(saved, markets), account: enrichSubAccount(saved, markets),
    direction: toSub ? 'main_to_sub' : 'sub_to_main', asset, amount, demo: true,
    note: 'DEMO transfer ' + (toSub ? 'main wallet → sub-account' : 'sub-account → main wallet') + ' completed. No real funds moved.' };
}
// ---- Tax report (DEMO): realized PnL (FIFO spot + closed positions) + CSV ----
function csvCell(v) {
  const s = String(v == null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
async function getTaxReport(db, markets, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const year = input.year != null && /^\d{4}$/.test(String(input.year)) ? String(input.year) : null;
  const [trades, futures, margin, options, earnPositions, academyProgress, referrals, conversions] = await Promise.all([
    listTrades(db, { limit: 500 }), listEntity(db, 'futuresPositions'), listEntity(db, 'marginPositions'),
    listEntity(db, 'optionPositions'), listEntity(db, 'earnPositions'), listEntity(db, 'academyProgress'),
    listEntity(db, 'referrals'), listEntity(db, 'conversions')
  ]);
  const rows = [];
  // Spot FIFO: buys form lots, sells match oldest lots first.
  const lots = {}; // base -> [{amount, price}]
  const chronological = trades.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  let spotRealizedPnl = 0, spotSellCount = 0;
  for (const t of chronological) {
    const coin = coinBySymbol(t.symbol);
    const base = coin ? coin.base : t.symbol;
    if (!lots[base]) lots[base] = [];
    if (t.side === 'buy') { lots[base].push({ amount: t.amount, price: t.price }); continue; }
    if (t.side !== 'sell') continue;
    spotSellCount++;
    let remaining = t.amount, costBasis = 0, matched = 0;
    while (remaining > 1e-12 && lots[base].length) {
      const lot = lots[base][0];
      const take = Math.min(remaining, lot.amount);
      costBasis += take * lot.price; matched += take; remaining = round(remaining - take);
      lot.amount = round(lot.amount - take);
      if (lot.amount <= 1e-12) lots[base].shift();
    }
    const proceeds = round(t.total, 2);
    const realized = round(proceeds - costBasis - (t.fee || 0), 2);
    spotRealizedPnl = round(spotRealizedPnl + realized, 2);
    rows.push({ date: t.created_at, type: 'spot_sell', symbol: t.symbol, asset: base, amount: t.amount,
      proceedsUsd: proceeds, costBasisUsd: round(costBasis, 2), realizedPnlUsd: realized, feeUsd: t.fee || 0,
      note: matched < t.amount
        ? 'DEMO FIFO; ' + round(t.amount - matched) + ' ' + base + ' had no matching buy lot in demo history (cost basis 0 for that part)'
        : 'DEMO FIFO spot disposal' });
  }
  let futuresPnl = 0, marginPnl = 0, optionsPnl = 0;
  for (const p of futures) {
    if (!['closed', 'liquidated'].includes(p.status) || p.realizedPnl == null) continue;
    futuresPnl = round(futuresPnl + p.realizedPnl, 2);
    rows.push({ date: p.closed_at || p.created_at, type: 'futures_close', symbol: p.symbol, asset: 'USDT',
      amount: p.quantity, proceedsUsd: round(p.margin + p.realizedPnl, 2), costBasisUsd: p.margin,
      realizedPnlUsd: p.realizedPnl, feeUsd: 0, note: 'DEMO futures ' + p.side + ' ' + p.leverage + 'x (' + p.status + ')' });
  }
  for (const p of margin) {
    if (!['closed', 'liquidated'].includes(p.status) || p.realizedPnl == null) continue;
    marginPnl = round(marginPnl + p.realizedPnl, 2);
    rows.push({ date: p.closed_at || p.created_at, type: 'margin_close', symbol: p.symbol, asset: 'USDT',
      amount: p.quantity, proceedsUsd: round(p.collateral + p.realizedPnl, 2), costBasisUsd: p.collateral,
      realizedPnlUsd: p.realizedPnl, feeUsd: p.interestPaid || 0, note: 'DEMO margin ' + p.side + ' ' + p.leverage + 'x (' + p.status + '), interest paid shown as fee' });
  }
  for (const p of options) {
    if (p.status !== 'settled' || p.realizedPnl == null) continue;
    optionsPnl = round(optionsPnl + p.realizedPnl, 2);
    rows.push({ date: p.settled_at || p.created_at, type: 'option_settle', symbol: p.symbol, asset: 'USDT',
      amount: p.quantity, proceedsUsd: p.payoff || 0, costBasisUsd: p.premium,
      realizedPnlUsd: p.realizedPnl, feeUsd: 0, note: 'DEMO ' + p.optionType + ' strike ' + p.strike + ' (' + (p.outcome || 'settled') + ')' });
  }
  let incomeUsd = 0;
  for (const p of earnPositions) {
    if (!(p.claimedReward > 0)) continue;
    const usd = round(p.claimedReward * priceOf(markets, p.asset), 2);
    incomeUsd = round(incomeUsd + usd, 2);
    rows.push({ date: p.lastClaimAt || p.started_at, type: 'earn_reward', symbol: null, asset: p.asset,
      amount: p.claimedReward, proceedsUsd: usd, costBasisUsd: 0, realizedPnlUsd: usd, feeUsd: 0,
      note: 'DEMO earn rewards claimed (valued at current demo price)' });
  }
  for (const p of academyProgress) {
    if (!p.rewardClaimed) continue;
    const usd = round(p.rewardAmount * priceOf(markets, p.rewardAsset), 2);
    incomeUsd = round(incomeUsd + usd, 2);
    rows.push({ date: p.completed_at, type: 'academy_reward', symbol: null, asset: p.rewardAsset,
      amount: p.rewardAmount, proceedsUsd: usd, costBasisUsd: 0, realizedPnlUsd: usd, feeUsd: 0,
      note: 'DEMO Academy Learn & Earn reward' });
  }
  for (const r of referrals) {
    if (!(r.bonus > 0)) continue;
    incomeUsd = round(incomeUsd + r.bonus, 2);
    rows.push({ date: r.joined_at, type: 'referral_bonus', symbol: null, asset: 'USDT',
      amount: r.bonus, proceedsUsd: r.bonus, costBasisUsd: 0, realizedPnlUsd: r.bonus, feeUsd: 0,
      note: 'DEMO referral bonus' });
  }
  const filtered = (year ? rows.filter(r => String(r.date || '').startsWith(year)) : rows)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const byAssetMap = {};
  for (const r of filtered) {
    if (!byAssetMap[r.asset]) byAssetMap[r.asset] = { asset: r.asset, events: 0, realizedPnlUsd: 0, proceedsUsd: 0 };
    byAssetMap[r.asset].events++;
    byAssetMap[r.asset].realizedPnlUsd = round(byAssetMap[r.asset].realizedPnlUsd + r.realizedPnlUsd, 2);
    byAssetMap[r.asset].proceedsUsd = round(byAssetMap[r.asset].proceedsUsd + r.proceedsUsd, 2);
  }
  const totalFeesUsd = round(trades.reduce((s, t) => s + (t.fee || 0), 0) +
    conversions.reduce((s, c) => s + (c.feeUsdt || 0), 0), 2);
  const summary = {
    year: year || 'all',
    totalRealizedPnlUsd: round(filtered.reduce((s, r) => s + r.realizedPnlUsd, 0), 2),
    spotRealizedPnlUsd: spotRealizedPnl, futuresPnlUsd: futuresPnl, marginPnlUsd: marginPnl,
    optionsPnlUsd: optionsPnl, incomeUsd,
    totalProceedsUsd: round(filtered.reduce((s, r) => s + r.proceedsUsd, 0), 2),
    totalCostBasisUsd: round(filtered.reduce((s, r) => s + r.costBasisUsd, 0), 2),
    totalFeesUsd, tradeCount: trades.length, spotSellCount, taxableEventCount: filtered.length
  };
  const header = 'date,type,symbol,asset,amount,proceeds_usd,cost_basis_usd,realized_pnl_usd,fee_usd,note';
  const csv = [header].concat(filtered.map(r => [
    r.date, r.type, r.symbol || '', r.asset, r.amount, r.proceedsUsd, r.costBasisUsd,
    r.realizedPnlUsd, r.feeUsd, r.note
  ].map(csvCell).join(','))).join('\n');
  return { summary, byAsset: Object.values(byAssetMap), rows: filtered, csv, demo: true,
    note: 'DEMO tax report — fictional trades only, FIFO spot cost basis plus closed futures/margin/options and demo income. Not tax advice.' };
}
// ---- Fear & Greed (alternative.me, live; never fabricated) ----
let fearGreedCache = null; // {at, data:{fearGreed,note}}
async function getFearGreed(opts) {
  opts = opts || {};
  if (!opts.force && fearGreedCache && Date.now() - fearGreedCache.at < (fearGreedCache.data.fearGreed ? 3600e3 : 60e3))
    return { ...fearGreedCache.data, cached: true };
  try {
    const fetchImpl = opts.fetchImpl || fetch;
    const r = await fetchImpl('https://api.alternative.me/fng/?limit=1',
      { headers: { accept: 'application/json', 'user-agent': 'LinnBinanceDemo/1.0 (demo exchange)' }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    const row = j && Array.isArray(j.data) && j.data[0];
    if (!row || row.value == null) throw new Error('alternative.me returned no index value');
    const ts = Number(row.timestamp);
    const data = { fearGreed: {
      value: Number(row.value), classification: String(row.value_classification || ''),
      timestamp: ts > 0 ? new Date(ts * 1000).toISOString() : new Date().toISOString(),
      source: 'alternative.me Fear & Greed Index (live)'
    }, note: null, demo: true };
    fearGreedCache = { at: Date.now(), data };
    return { ...data, cached: false };
  } catch (e) {
    const data = { fearGreed: null, note: 'Fear & Greed index unavailable (alternative.me unreachable: ' + e.message + ') — no value shown rather than a fabricated one.', demo: true };
    fearGreedCache = { at: Date.now(), data };
    return { ...data, cached: false };
  }
}
// ---- Advanced bots / structured / mining / OTC / gift / red packet / square / announcements (all DEMO) ----
function cleanText(v, fallback, max) {
  const s = String(v == null ? '' : v).trim().slice(0, max || 200);
  return s || fallback || '';
}
function clampNum(v, def, min, max) {
  const n = Number(v);
  if (!isFinite(n)) return def;
  return Math.min(max, Math.max(min, n));
}
function elapsedDays(iso, nowMs) {
  const t = new Date(iso || 0).getTime();
  if (!isFinite(t) || t <= 0) return 0;
  return Math.max(0, ((nowMs || Date.now()) - t) / 864e5);
}
function rangeParams(input, spot) {
  const lower = Number(input.lowerPrice != null ? input.lowerPrice : (input.lower != null ? input.lower : spot * 0.85));
  const upper = Number(input.upperPrice != null ? input.upperPrice : (input.upper != null ? input.upper : spot * 1.15));
  if (!(lower > 0) || !(upper > lower)) throw httpError('lowerPrice must be positive and below upperPrice');
  return { lowerPrice: round(lower, 6), upperPrice: round(upper, 6) };
}
function simBotProfit(investment, startPrice, mark, createdAt, factor) {
  const days = Math.min(30, elapsedDays(createdAt));
  let pct = days * 0.0015; // simulated grid/DCA harvest (demo)
  if (mark > 0 && startPrice > 0) pct += (mark / startPrice - 1) * (factor == null ? 0.5 : factor);
  pct = Math.max(-0.2, Math.min(0.5, pct));
  return round(Math.max(-investment, investment * pct), 2);
}
// 1. Advanced spot grid / DCA bots
function enrichAdvBot(b, markets) {
  const coin = coinBySymbol(b.symbol);
  const currentPrice = coin ? priceOf(markets, coin.base) : b.startPrice;
  const simulatedProfit = b.status === 'running'
    ? simBotProfit(b.investment, b.startPrice, currentPrice, b.created_at, b.type === 'dca' ? 0.8 : 0.5)
    : (b.profit || 0);
  return { ...b, currentPrice: round(currentPrice, 6), simulatedProfit,
    profit: b.status === 'running' ? simulatedProfit : (b.profit || 0),
    totalValue: round(Math.max(0, b.investment + simulatedProfit), 2),
    runtimeDays: round(elapsedDays(b.created_at), 2), demo: true };
}
async function listAdvBots(db, markets) {
  if (db) await ensureDb(db);
  const bots = (await listEntity(db, 'advBots')).map(b => enrichAdvBot(b, markets));
  const running = bots.filter(b => b.status === 'running');
  return { bots, stats: { total: bots.length, running: running.length,
      stopped: bots.filter(b => b.status === 'stopped').length,
      totalInvestment: round(running.reduce((s, b) => s + b.investment, 0), 2),
      totalSimulatedProfit: round(running.reduce((s, b) => s + b.simulatedProfit, 0), 2) },
    demo: true, note: 'DEMO advanced spot grid/DCA bots — simulated only, investment locked in demo wallet, no real orders.' };
}
async function createAdvBot(db, input, markets) {
  if (db) await ensureDb(db);
  input = input || {};
  const type = /dca/i.test(String(input.type || input.botType || 'grid')) ? 'dca' : 'grid';
  const coin = coinBySymbol(input.symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + (input.symbol || ''), 404);
  const spot = priceOf(markets, coin.base);
  const dcaAmount = input.dcaAmount != null ? posAmount(input.dcaAmount, 'dcaAmount')
    : (type === 'dca' && input.amount != null && input.investment == null ? posAmount(input.amount, 'dcaAmount') : null);
  const periods = Math.round(clampNum(input.periods, 10, 1, 365));
  const investment = input.investment != null ? posAmount(input.investment, 'investment')
    : (dcaAmount ? round(dcaAmount * periods, 2) : posAmount(input.amount, 'investment'));
  const { lowerPrice, upperPrice } = rangeParams(input, spot);
  const grids = Math.round(clampNum(input.grids != null ? input.grids : input.gridCount, 20, 2, 200));
  const dcaInterval = type === 'dca' ? cleanText(input.dcaInterval || input.interval, 'daily', 20) : null;
  const finalDcaAmount = type === 'dca' ? (dcaAmount || round(investment / periods, 2)) : null;
  await lockAvailable(db, 'USDT', investment);
  const bot = await saveEntity(db, 'advBots', {
    code: newCode('ADVBOT'), type, symbol: symbolOf(coin), investment, lowerPrice, upperPrice, grids,
    dcaAmount: finalDcaAmount, dcaInterval, status: 'running', profit: 0,
    startPrice: round(spot, 6),
    params: { type, symbol: symbolOf(coin), lowerPrice, upperPrice, grids, investment, dcaAmount: finalDcaAmount, dcaInterval },
    created_at: new Date().toISOString(), stopped_at: null
  });
  const out = enrichAdvBot(bot, markets);
  return { bot: out, advBot: out, demo: true, note: 'DEMO ' + type.toUpperCase() + ' bot started; investment locked in demo wallet. No real orders.' };
}
async function stopAdvBot(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  const bot = await findEntity(db, 'advBots', idOrCode);
  if (!bot) throw httpError('Advanced bot not found', 404);
  if (bot.status !== 'running') throw httpError('Bot is not running (status: ' + bot.status + ')', 409);
  const coin = coinBySymbol(bot.symbol);
  const mark = coin ? priceOf(markets, coin.base) : bot.startPrice;
  const profit = simBotProfit(bot.investment, bot.startPrice, mark, bot.created_at, bot.type === 'dca' ? 0.8 : 0.5);
  bot.profit = profit; bot.status = 'stopped'; bot.stopped_at = new Date().toISOString();
  const saved = enrichAdvBot(await saveEntity(db, 'advBots', bot), markets);
  await unlockToAvailable(db, 'USDT', bot.investment, Math.max(0, bot.investment + profit));
  return { bot: saved, advBot: saved, profit, returnedAmount: round(Math.max(0, bot.investment + profit), 2),
    demo: true, note: 'DEMO bot stopped; investment + simulated profit returned to demo wallet.' };
}
function syntheticCandles(coin, spot, n, interval) {
  const r = rng(hashStr(coin.base + ':' + interval + ':backtest'));
  const stepMs = (INTERVALS[interval] || 1440) * 60 * 1000;
  const start = Math.floor(Date.now() / stepMs) * stepMs - (n - 1) * stepMs;
  let p = spot * (1 - (r() - 0.5) * 0.12);
  const candles = [];
  for (let i = 0; i < n; i++) {
    const open = p;
    const drift = (spot - p) / Math.max(1, n - i) * 0.5;
    const close = i === n - 1 ? spot : Math.max(open * 0.5, open + drift + open * (r() - 0.5) * 0.02);
    candles.push({ time: Math.floor((start + i * stepMs) / 1000), open: round(open, 6),
      high: round(Math.max(open, close) * (1 + r() * 0.004), 6),
      low: round(Math.min(open, close) * (1 - r() * 0.004), 6), close: round(close, 6), volume: null });
    p = close;
  }
  return candles;
}
async function backtestBot(db, input, markets, opts) {
  input = input || {}; opts = opts || {};
  const type = /dca/i.test(String(input.type || input.botType || 'grid')) ? 'dca' : 'grid';
  const coin = coinBySymbol(input.symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + (input.symbol || ''), 404);
  const spot = priceOf(markets, coin.base);
  const investment = input.investment != null ? posAmount(input.investment, 'investment') : 1000;
  const { lowerPrice, upperPrice } = rangeParams(input, spot);
  const grids = Math.round(clampNum(input.grids != null ? input.grids : input.gridCount, 20, 2, 200));
  const interval = INTERVALS[input.interval] ? input.interval : '1d';
  const limit = Math.round(clampNum(input.limit != null ? input.limit : input.days, 100, 10, 500));
  const dcaAmount = input.dcaAmount != null ? posAmount(input.dcaAmount, 'dcaAmount') : round(investment / 20, 2);
  let candles, source, synthetic = false;
  if (input.synthetic === true || input.forceSynthetic === true || opts.forceSynthetic) {
    candles = syntheticCandles(coin, spot, limit, interval);
    synthetic = true;
    source = 'Synthetic demo candles (labelled synthetic fallback — requested/forced for demo backtest)';
  } else {
    try {
      const k = await getKlines(symbolOf(coin), interval, limit, markets, { fetchImpl: opts.fetchImpl });
      candles = k.candles; source = k.source;
      synthetic = /synthetic/i.test(String(source || ''));
      if (synthetic) source = 'Synthetic demo candles (labelled synthetic fallback — ' + source + ')';
    } catch (e) {
      candles = syntheticCandles(coin, spot, limit, interval);
      synthetic = true;
      source = 'Synthetic demo candles (labelled synthetic fallback — klines unreachable: ' + e.message + ')';
    }
  }
  let cash = investment, holdingsQty = 0, trades = 0;
  const lots = [];
  const equityCurve = [];
  let peak = investment, maxDrawdown = 0;
  const levels = [];
  for (let i = 0; i <= grids; i++) levels.push(lowerPrice + (upperPrice - lowerPrice) * i / grids);
  const perGrid = investment / grids;
  let prev = candles.length ? candles[0].close : spot;
  candles.forEach((c, idx) => {
    const price = Number(c.close) || prev;
    if (type === 'dca') {
      const spend = Math.min(dcaAmount, cash);
      if (spend > 0 && price > 0) { cash -= spend; holdingsQty += spend / price; trades++; }
    } else if (idx > 0) {
      const crossed = levels.filter(l => (prev > l && price <= l) || (prev < l && price >= l));
      for (const level of crossed) {
        if (price < prev && cash >= perGrid * 0.999) { // crossed down: grid buy
          const spend = Math.min(perGrid, cash);
          const qty = spend / level;
          cash -= spend; holdingsQty += qty; lots.push({ qty, price: level }); trades++;
        } else if (price > prev && lots.length) { // crossed up: grid sell oldest lot
          const lot = lots.shift();
          cash += lot.qty * level; holdingsQty = Math.max(0, holdingsQty - lot.qty); trades++;
        }
      }
    }
    const equity = cash + holdingsQty * price;
    peak = Math.max(peak, equity);
    if (peak > 0) maxDrawdown = Math.max(maxDrawdown, (peak - equity) / peak * 100);
    equityCurve.push({ time: c.time, price: round(price, 6), equity: round(equity, 2) });
    prev = price;
  });
  const finalEquity = equityCurve.length ? equityCurve[equityCurve.length - 1].equity : investment;
  const backtest = {
    type, symbol: symbolOf(coin), investment, lowerPrice, upperPrice, grids,
    dcaAmount: type === 'dca' ? dcaAmount : null,
    dcaInterval: type === 'dca' ? cleanText(input.dcaInterval || input.interval, 'daily', 20) : null,
    interval, candles: candles.length, source, dataSource: source, synthetic,
    returnPct: round((finalEquity / investment - 1) * 100, 2),
    totalReturn: round(finalEquity - investment, 2), finalEquity: round(finalEquity, 2),
    trades, maxDrawdown: round(maxDrawdown, 2), equityCurve,
    startPrice: candles.length ? round(candles[0].close, 6) : spot,
    endPrice: candles.length ? round(candles[candles.length - 1].close, 6) : spot,
    demo: true,
    note: synthetic
      ? 'DEMO backtest on SYNTHETIC labelled demo candles — not real market history, not financial advice.'
      : 'DEMO backtest on real public mirror klines (read-only market data); simulated fills, no real trading, not financial advice.'
  };
  return { backtest, demo: true, note: backtest.note };
}
// 2. Futures grid bot
function enrichFuturesGrid(b, markets) {
  const coin = coinBySymbol(b.symbol);
  const currentPrice = coin ? priceOf(markets, coin.base) : b.entryPrice;
  let pnl = b.profit || 0;
  if (b.status === 'running' && b.entryPrice > 0) {
    const move = currentPrice / b.entryPrice - 1;
    const harvest = Math.min(30, elapsedDays(b.created_at)) * 0.0015;
    let pct;
    if (b.direction === 'long') pct = move * b.leverage * 0.5 + harvest;
    else if (b.direction === 'short') pct = -move * b.leverage * 0.5 + harvest;
    else pct = Math.abs(move) * b.leverage * 0.25 + harvest;
    pnl = round(Math.max(-b.investment, Math.min(b.investment * 2, b.investment * pct)), 2);
  }
  return { ...b, currentPrice: round(currentPrice, 6), unrealizedPnl: b.status === 'running' ? pnl : 0,
    pnl, profit: b.status === 'running' ? pnl : (b.profit || 0),
    totalValue: round(Math.max(0, b.investment + pnl), 2),
    runtimeDays: round(elapsedDays(b.created_at), 2), demo: true };
}
async function listFuturesGrid(db, markets) {
  if (db) await ensureDb(db);
  const bots = (await listEntity(db, 'futuresGridBots')).map(b => enrichFuturesGrid(b, markets));
  const running = bots.filter(b => b.status === 'running');
  return { bots, stats: { total: bots.length, running: running.length,
      stopped: bots.filter(b => b.status === 'stopped').length,
      totalInvestment: round(running.reduce((s, b) => s + b.investment, 0), 2),
      totalUnrealizedPnl: round(running.reduce((s, b) => s + b.unrealizedPnl, 0), 2) },
    demo: true, note: 'DEMO futures grid bots (long/short/neutral) — simulated PnL, investment locked in demo wallet, no real trading.' };
}
async function createFuturesGrid(db, input, markets) {
  if (db) await ensureDb(db);
  input = input || {};
  const direction = ['long', 'short', 'neutral'].includes(String(input.direction || input.side || 'neutral').toLowerCase())
    ? String(input.direction || input.side || 'neutral').toLowerCase() : null;
  if (!direction) throw httpError('direction must be long, short or neutral');
  const coin = coinBySymbol(input.symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + (input.symbol || ''), 404);
  const spot = priceOf(markets, coin.base);
  const investment = posAmount(input.investment != null ? input.investment : input.amount, 'investment');
  const leverage = Math.round(clampNum(input.leverage, 5, 1, 50));
  const { lowerPrice, upperPrice } = rangeParams(input, spot);
  const grids = Math.round(clampNum(input.grids != null ? input.grids : input.gridCount, 20, 2, 200));
  await lockAvailable(db, 'USDT', investment);
  const bot = await saveEntity(db, 'futuresGridBots', {
    code: newCode('FGRID'), symbol: symbolOf(coin), direction, leverage, lowerPrice, upperPrice, grids,
    investment, status: 'running', profit: 0, entryPrice: round(spot, 6),
    params: { symbol: symbolOf(coin), direction, leverage, lowerPrice, upperPrice, grids, investment },
    created_at: new Date().toISOString(), stopped_at: null
  });
  const out = enrichFuturesGrid(bot, markets);
  return { bot: out, futuresGridBot: out, demo: true, note: 'DEMO futures grid bot started; investment locked in demo wallet. No real trading.' };
}
async function stopFuturesGrid(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  const bot = await findEntity(db, 'futuresGridBots', idOrCode);
  if (!bot) throw httpError('Futures grid bot not found', 404);
  if (bot.status !== 'running') throw httpError('Bot is not running (status: ' + bot.status + ')', 409);
  const pnl = enrichFuturesGrid(bot, markets).unrealizedPnl;
  bot.profit = pnl; bot.status = 'stopped'; bot.stopped_at = new Date().toISOString();
  const saved = enrichFuturesGrid(await saveEntity(db, 'futuresGridBots', bot), markets);
  await unlockToAvailable(db, 'USDT', bot.investment, Math.max(0, bot.investment + pnl));
  return { bot: saved, futuresGridBot: saved, pnl, profit: pnl,
    returnedAmount: round(Math.max(0, bot.investment + pnl), 2),
    demo: true, note: 'DEMO futures grid bot stopped; investment + simulated PnL returned to demo wallet.' };
}
// 3. Dual investment
function enrichDualProduct(p) {
  return { ...p, settlementDate: p.settlementAt,
    daysToSettlement: round(Math.max(0, (new Date(p.settlementAt).getTime() - Date.now()) / 864e5), 2), demo: true };
}
function enrichDualSub(s) {
  const estimatedYield = round(s.amount * s.apr / 100 * (s.termDays || 7) / 365);
  return { ...s, settlementDate: s.settlementAt, estimatedYield, demo: true };
}
async function listDual(db) {
  if (db) await ensureDb(db);
  const products = (await listEntity(db, 'dualProducts')).map(enrichDualProduct);
  const subscriptions = (await listEntity(db, 'dualSubscriptions')).map(enrichDualSub);
  const active = subscriptions.filter(s => s.status === 'active');
  return { products, subscriptions, stats: { productCount: products.length, activeSubscriptions: active.length,
      settledSubscriptions: subscriptions.filter(s => s.status === 'settled').length,
      totalSubscribedUsdt: round(active.filter(s => s.subscribeAsset === 'USDT').reduce((sum, s) => sum + s.amount, 0), 2) },
    demo: true, note: 'DEMO dual investment — fictional products/APR, subscribed funds locked in demo wallet, simulated settlement.' };
}
async function subscribeDual(db, input, markets) {
  if (db) await ensureDb(db);
  input = input || {};
  const products = await listEntity(db, 'dualProducts');
  let product = null;
  const ref = input.productId != null ? input.productId : (input.productCode != null ? input.productCode : (input.id != null ? input.id : input.code));
  if (ref != null) product = products.find(p => String(p.id) === String(ref) || p.code === String(ref)) || null;
  if (!product && (input.asset || input.symbol)) {
    const asset = validAsset(input.asset || (coinBySymbol(input.symbol) || {}).base);
    const dir = input.direction ? String(input.direction).toLowerCase() : null;
    product = products.find(p => p.asset === asset && p.status === 'active' && (!dir || p.direction === dir)) || null;
  }
  if (!product) throw httpError('Dual investment product not found (pass productId/productCode or asset)', 404);
  if (product.status !== 'active') throw httpError('Dual product is not active', 409);
  const amount = posAmount(input.amount, 'amount');
  if (product.minAmount && amount < product.minAmount)
    throw httpError('Minimum subscription is ' + product.minAmount + ' ' + product.subscribeAsset);
  await lockAvailable(db, product.subscribeAsset, amount);
  const sub = await saveEntity(db, 'dualSubscriptions', {
    code: newCode('DUAL'), productCode: product.code, asset: product.asset, symbol: product.symbol,
    direction: product.direction, subscribeAsset: product.subscribeAsset, amount,
    targetPrice: product.targetPrice, apr: product.apr, termDays: product.termDays,
    settlementAt: product.settlementAt, status: 'active', outcome: null, settlePrice: null,
    yieldAmount: null, settlementAsset: null, settlementAmount: null,
    created_at: new Date().toISOString(), settled_at: null
  });
  const out = enrichDualSub(sub);
  return { subscription: out, dualSubscription: out, product: enrichDualProduct(product),
    demo: true, note: 'DEMO dual investment subscribed; ' + amount + ' ' + product.subscribeAsset + ' locked in demo wallet.' };
}
async function settleDual(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  const sub = await findEntity(db, 'dualSubscriptions', idOrCode);
  if (!sub) throw httpError('Dual subscription not found', 404);
  if (sub.status !== 'active') throw httpError('Dual subscription is not active (status: ' + sub.status + ')', 409);
  const spot = priceOf(markets, sub.asset);
  const yieldAmount = round(sub.amount * sub.apr / 100 * (sub.termDays || 7) / 365);
  const total = sub.amount + yieldAmount;
  let outcome, settlementAsset, settlementAmount;
  if (sub.subscribeAsset === 'USDT') { // buy_low
    if (spot <= sub.targetPrice) {
      outcome = 'converted'; settlementAsset = sub.asset; settlementAmount = round(total / sub.targetPrice);
      await unlockToAvailable(db, 'USDT', sub.amount, 0);
      await creditAvailable(db, settlementAsset, settlementAmount);
    } else {
      outcome = 'yield_in_usdt'; settlementAsset = 'USDT'; settlementAmount = round(total, 2);
      await unlockToAvailable(db, 'USDT', sub.amount, settlementAmount);
    }
  } else { // sell_high, subscribed in the asset
    if (spot >= sub.targetPrice) {
      outcome = 'converted'; settlementAsset = 'USDT'; settlementAmount = round(total * sub.targetPrice, 2);
      await unlockToAvailable(db, sub.subscribeAsset, sub.amount, 0);
      await creditAvailable(db, 'USDT', settlementAmount);
    } else {
      outcome = 'yield_in_asset'; settlementAsset = sub.subscribeAsset; settlementAmount = round(total);
      await unlockToAvailable(db, sub.subscribeAsset, sub.amount, settlementAmount);
    }
  }
  Object.assign(sub, { status: 'settled', outcome, settlePrice: round(spot, 6), yieldAmount,
    settlementAsset, settlementAmount, settled_at: new Date().toISOString() });
  const saved = enrichDualSub(await saveEntity(db, 'dualSubscriptions', sub));
  return { subscription: saved, dualSubscription: saved, outcome, settlementAsset, settlementAmount, yieldAmount,
    demo: true, note: 'DEMO dual investment settled (simulated early settlement allowed in demo): ' +
      settlementAmount + ' ' + settlementAsset + ' credited to demo wallet.' };
}
// 4. Shark fin structured products
function enrichSharkProduct(p) {
  return { ...p, settlementDate: p.settlementAt,
    aprTiers: Array.isArray(p.aprTiers) ? p.aprTiers : [], demo: true };
}
function enrichSharkSub(s, markets) {
  const spot = markets ? priceOf(markets, s.asset) : null;
  return { ...s, settlementDate: s.settlementAt,
    aprTiers: Array.isArray(s.aprTiers) ? s.aprTiers : [],
    currentPrice: spot == null ? null : round(spot, 6),
    inRangeNow: spot == null ? null : (spot >= s.lowerPrice && spot <= s.upperPrice),
    estimatedYieldInRange: round(s.amount * s.enhancedApr / 100 * (s.termDays || 14) / 365, 2),
    estimatedYieldOutOfRange: round(s.amount * s.baseApr / 100 * (s.termDays || 14) / 365, 2), demo: true };
}
async function listSharkFin(db, markets) {
  if (db) await ensureDb(db);
  const products = (await listEntity(db, 'sharkFinProducts')).map(enrichSharkProduct);
  const subscriptions = (await listEntity(db, 'sharkFinSubscriptions')).map(s => enrichSharkSub(s, markets));
  const active = subscriptions.filter(s => s.status === 'active');
  return { products, subscriptions, stats: { productCount: products.length, activeSubscriptions: active.length,
      settledSubscriptions: subscriptions.filter(s => s.status === 'settled').length,
      totalSubscribedUsdt: round(active.reduce((sum, s) => sum + s.amount, 0), 2) },
    demo: true, note: 'DEMO shark fin structured products — fictional ranges/APR tiers, USDT locked in demo wallet, simulated settlement.' };
}
async function subscribeSharkFin(db, input, markets) {
  if (db) await ensureDb(db);
  input = input || {};
  const products = await listEntity(db, 'sharkFinProducts');
  let product = null;
  const ref = input.productId != null ? input.productId : (input.productCode != null ? input.productCode : (input.id != null ? input.id : input.code));
  if (ref != null) product = products.find(p => String(p.id) === String(ref) || p.code === String(ref)) || null;
  if (!product && (input.asset || input.symbol)) {
    const asset = validAsset(input.asset || (coinBySymbol(input.symbol) || {}).base);
    product = products.find(p => p.asset === asset && p.status === 'active') || null;
  }
  if (!product) throw httpError('Shark fin product not found (pass productId/productCode or asset)', 404);
  if (product.status !== 'active') throw httpError('Shark fin product is not active', 409);
  const amount = posAmount(input.amount, 'amount');
  if (product.minAmount && amount < product.minAmount)
    throw httpError('Minimum subscription is ' + product.minAmount + ' USDT');
  await lockAvailable(db, 'USDT', amount);
  const sub = await saveEntity(db, 'sharkFinSubscriptions', {
    code: newCode('SHARK'), productCode: product.code, asset: product.asset, symbol: product.symbol, amount,
    lowerPrice: product.lowerPrice, upperPrice: product.upperPrice, baseApr: product.baseApr,
    enhancedApr: product.enhancedApr, aprTiers: product.aprTiers, termDays: product.termDays,
    settlementAt: product.settlementAt, status: 'active', outcome: null, settlePrice: null,
    appliedApr: null, yieldAmount: null, settlementAmount: null,
    created_at: new Date().toISOString(), settled_at: null
  });
  const out = enrichSharkSub(sub, markets);
  return { subscription: out, sharkFinSubscription: out, product: enrichSharkProduct(product),
    demo: true, note: 'DEMO shark fin subscribed; ' + amount + ' USDT locked in demo wallet.' };
}
async function settleSharkFin(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  const sub = await findEntity(db, 'sharkFinSubscriptions', idOrCode);
  if (!sub) throw httpError('Shark fin subscription not found', 404);
  if (sub.status !== 'active') throw httpError('Shark fin subscription is not active (status: ' + sub.status + ')', 409);
  const spot = priceOf(markets, sub.asset);
  const inRange = spot >= sub.lowerPrice && spot <= sub.upperPrice;
  const appliedApr = inRange ? sub.enhancedApr : sub.baseApr;
  const yieldAmount = round(sub.amount * appliedApr / 100 * (sub.termDays || 14) / 365, 2);
  const settlementAmount = round(sub.amount + yieldAmount, 2);
  await unlockToAvailable(db, 'USDT', sub.amount, settlementAmount);
  Object.assign(sub, { status: 'settled', outcome: inRange ? 'in_range' : 'out_of_range',
    settlePrice: round(spot, 6), appliedApr, yieldAmount, settlementAmount,
    settled_at: new Date().toISOString() });
  const saved = enrichSharkSub(await saveEntity(db, 'sharkFinSubscriptions', sub), markets);
  return { subscription: saved, sharkFinSubscription: saved, outcome: saved.outcome, appliedApr,
    yieldAmount, settlementAmount, demo: true,
    note: 'DEMO shark fin settled (simulated early settlement allowed in demo) at ' + appliedApr +
      '% APR (' + saved.outcome + '); ' + settlementAmount + ' USDT credited to demo wallet.' };
}
// 5. Mining pool dashboard
const MINING_BTC_PER_TH_DAY = 0.00000045; // simulated demo accrual rate
function enrichMiner(w) {
  return { ...w, dailyEarnings: round(w.status === 'online' ? w.hashrate * MINING_BTC_PER_TH_DAY : 0),
    earningsAsset: 'BTC', demo: true };
}
async function listMining(db, markets) {
  if (db) await ensureDb(db);
  let workers = await listEntity(db, 'miningWorkers');
  const now = Date.now();
  for (const w of workers) { // simulated earnings accrual since last check (capped 30d)
    if (w.status !== 'online') continue;
    const days = Math.min(30, elapsedDays(w.lastAccrualAt, now));
    const accrued = w.hashrate * MINING_BTC_PER_TH_DAY * days;
    if (accrued > 1e-10) {
      w.pendingEarnings = round((w.pendingEarnings || 0) + accrued);
      w.totalEarned = round((w.totalEarned || 0) + accrued);
      w.lastAccrualAt = new Date(now).toISOString();
      await saveEntity(db, 'miningWorkers', w);
    }
  }
  workers = (await listEntity(db, 'miningWorkers')).map(enrichMiner);
  const claims = await listEntity(db, 'miningClaims');
  const online = workers.filter(w => w.status === 'online');
  const totalHashrate = round(online.reduce((s, w) => s + w.hashrate, 0), 2);
  const pending = round(workers.reduce((s, w) => s + (w.pendingEarnings || 0), 0));
  const dailyEstimate = round(online.reduce((s, w) => s + w.dailyEarnings, 0));
  const btcPrice = priceOf(markets, 'BTC');
  const poolHashrateTh = 650000000; // fictional demo pool size (650 EH/s)
  const earnings = { asset: 'BTC', pending, pendingUsdt: round(pending * btcPrice, 2),
    dailyEstimate, dailyEstimateUsdt: round(dailyEstimate * btcPrice, 2),
    totalClaimed: round(claims.reduce((s, c) => s + (c.amount || 0), 0)),
    totalEarned: round(workers.reduce((s, w) => s + (w.totalEarned || 0), 0)) };
  return { workers, claims,
    pool: { name: 'Linn Demo Mining Pool', algorithm: 'SHA-256 (demo)', demo: true,
      poolHashrateTh, poolHashrateEh: 650, yourHashrateTh: totalHashrate,
      sharePercent: round(totalHashrate / poolHashrateTh * 100, 8),
      activeWorkers: online.length, totalWorkers: workers.length,
      estimatedDailyEarningsBtc: dailyEstimate, payoutAsset: 'BTC' },
    earnings, stats: { totalWorkers: workers.length, activeWorkers: online.length,
      totalHashrateTh: totalHashrate, pendingEarningsBtc: pending, pendingEarningsUsdt: earnings.pendingUsdt },
    demo: true, note: 'DEMO mining pool — fictional workers/hashrate, simulated BTC earnings accrual, claim credits demo wallet.' };
}
async function addMiner(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const name = cleanText(input.name, 'demo-worker-' + crypto.randomBytes(2).toString('hex'), 60);
  const hashrate = clampNum(input.hashrate, 100, 1, 10000);
  const worker = await saveEntity(db, 'miningWorkers', {
    code: newCode('MINER'), name, algorithm: cleanText(input.algorithm, 'SHA-256 (demo)', 40),
    hashrate: round(hashrate, 2), status: 'online', pendingEarnings: 0, totalEarned: 0,
    lastAccrualAt: new Date().toISOString(), created_at: new Date().toISOString()
  });
  const out = enrichMiner(worker);
  return { worker: out, miner: out, demo: true, note: 'DEMO mining worker added (fictional hardware, no cost); simulated earnings start accruing.' };
}
async function claimMining(db, markets) {
  if (db) await ensureDb(db);
  const before = await listMining(db, markets); // accrues first
  const amount = before.earnings.pending;
  if (!(amount > 0)) throw httpError('No mining earnings to claim (demo)', 409);
  const workers = await listEntity(db, 'miningWorkers');
  for (const w of workers) {
    if (w.pendingEarnings > 0) { w.pendingEarnings = 0; w.lastAccrualAt = new Date().toISOString(); await saveEntity(db, 'miningWorkers', w); }
  }
  await creditAvailable(db, 'BTC', amount);
  const claim = await saveEntity(db, 'miningClaims', {
    code: newCode('MCLAIM'), asset: 'BTC', amount,
    amountUsdt: round(amount * priceOf(markets, 'BTC'), 2), status: 'completed (demo)',
    created_at: new Date().toISOString()
  });
  return { claim, claimedAmount: amount, asset: 'BTC', amountUsdt: claim.amountUsdt,
    demo: true, note: 'DEMO mining earnings claimed: ' + amount + ' BTC credited to demo wallet.' };
}
// 6. OTC desk
function enrichOtc(q) {
  const expired = q.status === 'quoted' && new Date(q.expiresAt).getTime() < Date.now();
  return { ...q, expired, demo: true };
}
async function listOtc(db) {
  if (db) await ensureDb(db);
  const quotes = (await listEntity(db, 'otcQuotes')).map(enrichOtc);
  return { quotes, supportedPairs: COINS.map(c => c.base + '/USDT'),
    stats: { total: quotes.length, quoted: quotes.filter(q => q.status === 'quoted' && !q.expired).length,
      settled: quotes.filter(q => q.status === 'settled').length },
    demo: true, note: 'DEMO OTC desk — quotes use live public mirror spot price plus a simulated spread; settlement is fictional.' };
}
async function requestOtcQuote(db, input, markets) {
  if (db) await ensureDb(db);
  input = input || {};
  const coin = coinBySymbol(input.symbol || input.pair || input.asset || 'BTCUSDT');
  if (!coin) throw httpError('Unknown pair: ' + (input.pair || input.symbol || input.asset || ''), 404);
  const side = String(input.side || 'buy').toLowerCase();
  if (!['buy', 'sell'].includes(side)) throw httpError('side must be buy or sell');
  const spot = priceOf(markets, coin.base);
  let amount;
  if (input.amount != null) amount = posAmount(input.amount, 'amount');
  else if (input.amountUsdt != null) amount = round(posAmount(input.amountUsdt, 'amountUsdt') / spot);
  else throw httpError('amount (base asset) or amountUsdt is required');
  const spreadBps = clampNum(input.spreadBps, 20, 0, 500);
  const quotePrice = round(spot * (side === 'buy' ? 1 + spreadBps / 20000 : 1 - spreadBps / 20000), 6);
  const quote = await saveEntity(db, 'otcQuotes', {
    code: newCode('OTC'), pair: coin.base + '/USDT', symbol: symbolOf(coin), asset: coin.base, side,
    amount, spotPrice: round(spot, 6), quotePrice, spreadBps, totalUsdt: round(amount * quotePrice, 2),
    status: 'quoted', expiresAt: new Date(Date.now() + 5 * 60e3).toISOString(),
    created_at: new Date().toISOString(), settled_at: null
  });
  const out = enrichOtc(quote);
  return { quote: out, otcQuote: out, demo: true,
    note: 'DEMO OTC quote (' + spreadBps + ' bps simulated spread on live mirror spot); accept within 5 minutes to settle vs demo wallet.' };
}
async function acceptOtcQuote(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  const quote = await findEntity(db, 'otcQuotes', idOrCode);
  if (!quote) throw httpError('OTC quote not found', 404);
  if (quote.status !== 'quoted') throw httpError('OTC quote is not open (status: ' + quote.status + ')', 409);
  if (new Date(quote.expiresAt).getTime() < Date.now()) {
    quote.status = 'expired'; await saveEntity(db, 'otcQuotes', quote);
    throw httpError('OTC quote expired (demo) — request a fresh quote', 409);
  }
  if (quote.side === 'buy') {
    await debitAvailable(db, 'USDT', quote.totalUsdt);
    await creditAvailable(db, quote.asset, quote.amount);
  } else {
    await debitAvailable(db, quote.asset, quote.amount);
    await creditAvailable(db, 'USDT', quote.totalUsdt);
  }
  quote.status = 'settled'; quote.settled_at = new Date().toISOString();
  const saved = enrichOtc(await saveEntity(db, 'otcQuotes', quote));
  return { quote: saved, otcQuote: saved,
    settlement: { side: saved.side, asset: saved.asset, amount: saved.amount, totalUsdt: saved.totalUsdt, quotePrice: saved.quotePrice },
    demo: true, note: 'DEMO OTC trade settled vs demo wallet at the quoted price. No real trading.' };
}
// 7. Gift cards
async function listGiftCards(db) {
  if (db) await ensureDb(db);
  const cards = await listEntity(db, 'giftCards');
  return { cards, giftCards: cards,
    stats: { total: cards.length, active: cards.filter(c => c.status === 'active').length,
      redeemed: cards.filter(c => c.status === 'redeemed').length,
      activeValueUsdt: round(cards.filter(c => c.status === 'active').reduce((s, c) => s + c.amount, 0), 2) },
    demo: true, note: 'DEMO gift cards — buying locks fictional USDT; redeeming a code credits the demo wallet.' };
}
async function buyGiftCard(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const amount = posAmount(input.amount, 'amount');
  await lockAvailable(db, 'USDT', amount);
  let giftCode;
  const existing = await listEntity(db, 'giftCards');
  do {
    giftCode = 'GIFT-' + crypto.randomBytes(2).toString('hex').toUpperCase() + '-' + crypto.randomBytes(2).toString('hex').toUpperCase();
  } while (existing.some(c => c.giftCode === giftCode));
  const card = await saveEntity(db, 'giftCards', {
    code: newCode('GCARD'), giftCode, amount, asset: 'USDT',
    design: cleanText(input.design, 'gold', 30),
    message: cleanText(input.message, 'DEMO gift card — fictional USDT.', 200),
    recipient: cleanText(input.recipient, 'you', 60), owner: 'you', status: 'active',
    redeemedBy: null, created_at: new Date().toISOString(), redeemed_at: null
  });
  return { giftCard: card, card, giftCode, demo: true,
    note: 'DEMO gift card bought; ' + amount + ' USDT locked. Share code ' + giftCode + ' (demo) to redeem.' };
}
async function redeemGiftCard(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const ref = input.giftCode || input.code || input.id;
  if (ref == null || ref === '') throw httpError('giftCode is required');
  const cards = await listEntity(db, 'giftCards');
  const card = cards.find(c => c.giftCode === String(ref).toUpperCase() || c.code === String(ref) || String(c.id) === String(ref));
  if (!card) throw httpError('Gift card code not found (demo)', 404);
  if (card.status !== 'active') throw httpError('Gift card already ' + card.status + ' (demo)', 409);
  await unlockToAvailable(db, 'USDT', card.amount, card.amount);
  card.status = 'redeemed'; card.redeemedBy = 'you'; card.redeemed_at = new Date().toISOString();
  const saved = await saveEntity(db, 'giftCards', card);
  return { giftCard: saved, card: saved, redeemedAmount: saved.amount, asset: 'USDT',
    demo: true, note: 'DEMO gift card redeemed: ' + saved.amount + ' USDT credited to demo wallet.' };
}
// 8. Red packets (crypto angpao)
function enrichRedPacket(p) {
  return { ...p, claims: Array.isArray(p.claims) ? p.claims : [],
    remainingCount: Math.max(0, p.count - p.claimedCount), demo: true };
}
async function listRedPackets(db) {
  if (db) await ensureDb(db);
  const packets = (await listEntity(db, 'redPackets')).map(enrichRedPacket);
  return { packets, redPackets: packets,
    stats: { total: packets.length, active: packets.filter(p => p.status === 'active').length,
      completed: packets.filter(p => p.status === 'completed').length,
      remainingUsdt: round(packets.filter(p => p.status === 'active').reduce((s, p) => s + p.remainingAmount, 0), 2) },
    demo: true, note: 'DEMO red packets — creating locks fictional USDT; each claim pays a random share.' };
}
async function createRedPacket(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const totalAmount = posAmount(input.totalAmount != null ? input.totalAmount : (input.total != null ? input.total : input.amount), 'totalAmount');
  const count = Math.round(clampNum(input.count, 5, 1, 100));
  if (totalAmount < count * 0.01) throw httpError('totalAmount must allow at least 0.01 USDT per packet');
  await lockAvailable(db, 'USDT', totalAmount);
  const packet = await saveEntity(db, 'redPackets', {
    code: newCode('RED'), totalAmount: round(totalAmount, 2), count,
    message: cleanText(input.message, 'DEMO red packet — good luck! (fictional USDT)', 200),
    asset: 'USDT', claimedCount: 0, claimedAmount: 0, remainingAmount: round(totalAmount, 2),
    claims: [], status: 'active', created_at: new Date().toISOString(), completed_at: null
  });
  const out = enrichRedPacket(packet);
  return { redPacket: out, packet: out, demo: true,
    note: 'DEMO red packet created; ' + out.totalAmount + ' USDT locked for ' + count + ' claim(s).' };
}
async function claimRedPacket(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const ref = input.id != null ? input.id : input.code;
  const packet = await findEntity(db, 'redPackets', ref);
  if (!packet) throw httpError('Red packet not found', 404);
  if (packet.status !== 'active' || packet.claimedCount >= packet.count || packet.remainingAmount <= 0)
    throw httpError('Red packet is fully claimed (demo)', 409);
  const remainingCount = packet.count - packet.claimedCount;
  let share;
  if (remainingCount === 1) share = round(packet.remainingAmount, 2);
  else {
    const maxShare = Math.min(packet.remainingAmount - 0.01 * (remainingCount - 1),
      packet.remainingAmount * 2 / remainingCount);
    share = round(Math.max(0.01, Math.min(maxShare, 0.01 + Math.random() * Math.max(0.01, maxShare - 0.01))), 2);
  }
  const claimant = cleanText(input.claimant, 'you', 60);
  const claim = { claimant, amount: share, claimed_at: new Date().toISOString() };
  packet.claims = (Array.isArray(packet.claims) ? packet.claims : []).concat([claim]);
  packet.claimedCount += 1;
  packet.claimedAmount = round(packet.claimedAmount + share, 2);
  packet.remainingAmount = round(Math.max(0, packet.totalAmount - packet.claimedAmount), 2);
  if (packet.claimedCount >= packet.count) { packet.status = 'completed'; packet.completed_at = new Date().toISOString(); }
  const saved = enrichRedPacket(await saveEntity(db, 'redPackets', packet));
  // 'you' claiming credits your demo wallet; a demo claimant is paid out of the lock.
  await unlockToAvailable(db, 'USDT', share, claimant === 'you' ? share : 0);
  return { redPacket: saved, packet: saved, claim, claimedAmount: share, claimant,
    demo: true, note: claimant === 'you'
      ? 'DEMO red packet claimed: ' + share + ' USDT credited to demo wallet.'
      : 'DEMO red packet claimed by ' + claimant + ': ' + share + ' USDT paid out of the locked demo funds.' };
}
// 9. Square feed
async function listSquare(db) {
  if (db) await ensureDb(db);
  const follows = (await listEntity(db, 'squareFollows')).filter(f => f.status === 'following');
  const following = follows.map(f => f.author);
  const posts = (await listEntity(db, 'squarePosts')).map(p => ({ ...p, isFollowing: following.includes(p.author), demo: true }));
  return { posts, following, follows,
    stats: { postCount: posts.length, followingCount: following.length,
      totalLikes: posts.reduce((s, p) => s + (p.likes || 0), 0) },
    demo: true, note: 'DEMO Square feed — fictional community posts, not financial advice.' };
}
async function createSquarePost(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const content = cleanText(input.content || input.text, '', 500);
  if (!content) throw httpError('content is required');
  const coin = input.symbol ? coinBySymbol(input.symbol) : null;
  const post = await saveEntity(db, 'squarePosts', {
    code: newCode('SQ'), author: 'you', authorName: 'Linn (demo)', content,
    symbol: coin ? symbolOf(coin) : null, tag: cleanText(input.tag, coin ? coin.base : 'Demo', 30),
    likes: 0, liked: false, comments: 0, created_at: new Date().toISOString()
  });
  const out = { ...post, isFollowing: false, demo: true };
  return { post: out, squarePost: out, demo: true, note: 'DEMO Square post published (fictional community).' };
}
async function likeSquarePost(db, idOrCode) {
  if (db) await ensureDb(db);
  const post = await findEntity(db, 'squarePosts', idOrCode);
  if (!post) throw httpError('Square post not found', 404);
  post.liked = !post.liked;
  post.likes = Math.max(0, (post.likes || 0) + (post.liked ? 1 : -1));
  const saved = await saveEntity(db, 'squarePosts', post);
  const square = await listSquare(db);
  const out = square.posts.find(p => p.code === saved.code) || { ...saved, demo: true };
  return { post: out, squarePost: out, liked: out.liked, likes: out.likes,
    demo: true, note: out.liked ? 'DEMO Square post liked.' : 'DEMO Square post unliked.' };
}
async function followSquareUser(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const author = cleanText(input.author || input.username || input.user, '', 60);
  if (!author) throw httpError('author is required');
  const all = await listEntity(db, 'squareFollows');
  let follow = all.find(f => f.author === author);
  const wantUnfollow = input.unfollow === true || (input.toggle === true && follow && follow.status === 'following');
  if (!follow) {
    follow = await saveEntity(db, 'squareFollows', {
      code: newCode('SQF'), author, status: 'following', created_at: new Date().toISOString() });
  } else {
    follow.status = wantUnfollow ? 'unfollowed' : 'following';
    follow = await saveEntity(db, 'squareFollows', follow);
  }
  const square = await listSquare(db);
  return { follow, following: square.following, author, isFollowing: follow.status === 'following',
    demo: true, note: follow.status === 'following'
      ? 'DEMO Square: now following ' + author + '.' : 'DEMO Square: unfollowed ' + author + '.' };
}
// 10. Announcements center
function enrichAnnouncement(a) { return { ...a, read: !!a.isRead, content: a.body, demo: true }; }
async function listAnnouncements(db) {
  if (db) await ensureDb(db);
  const items = (await listEntity(db, 'announcements')).map(enrichAnnouncement);
  const categories = [...new Set(items.map(a => a.category))];
  return { items, announcements: items, categories,
    unread: items.filter(a => !a.isRead).length,
    stats: { total: items.length, unread: items.filter(a => !a.isRead).length,
      read: items.filter(a => a.isRead).length },
    demo: true, note: 'DEMO announcements center — fictional notices.' };
}
async function markAnnouncementRead(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  if (input.all === true || input.all === 'true') {
    const items = await listEntity(db, 'announcements');
    for (const a of items) if (!a.isRead) { a.isRead = true; await saveEntity(db, 'announcements', a); }
    const after = await listAnnouncements(db);
    return { announcement: null, item: null, unread: after.unread, items: after.items,
      demo: true, note: 'DEMO announcements: all marked read.' };
  }
  const ref = input.id != null ? input.id : input.code;
  const item = await findEntity(db, 'announcements', ref);
  if (!item) throw httpError('Announcement not found', 404);
  item.isRead = true;
  const saved = enrichAnnouncement(await saveEntity(db, 'announcements', item));
  const after = await listAnnouncements(db);
  return { announcement: saved, item: saved, unread: after.unread,
    demo: true, note: 'DEMO announcement marked read.' };
}

// ---- Tools+: airdrops, support tickets, address book, risk calc, market overview (all DEMO) ----
async function listAirdrops(db) {
  if (db) await ensureDb(db);
  const now = Date.now();
  const items = (await listEntity(db, 'airdrops')).map(a => ({
    ...a, demo: true,
    expired: a.status === 'available' && a.endsAt && new Date(a.endsAt).getTime() < now,
    claimable: a.status === 'available' && !(a.endsAt && new Date(a.endsAt).getTime() < now)
  }));
  return { items, airdrops: items,
    stats: { total: items.length, claimable: items.filter(a => a.claimable).length,
      claimed: items.filter(a => a.status === 'claimed').length },
    demo: true, note: 'DEMO airdrops — fictional rewards credited to the demo wallet only.' };
}
async function claimAirdrop(db, idOrCode) {
  if (db) await ensureDb(db);
  const item = await findEntity(db, 'airdrops', idOrCode);
  if (!item) throw httpError('Airdrop not found', 404);
  if (item.status === 'claimed') throw httpError('DEMO airdrop already claimed', 409);
  if (item.endsAt && new Date(item.endsAt).getTime() < Date.now()) throw httpError('DEMO airdrop has expired', 409);
  const asset = validAsset(item.asset);
  const amount = posAmount(item.rewardAmount, 'rewardAmount');
  await creditAvailable(db, asset, amount);
  item.status = 'claimed'; item.claimed_at = new Date().toISOString();
  const saved = await saveEntity(db, 'airdrops', item);
  await addTransaction(db, { kind: 'airdrop', asset, amount, address: 'DEMO airdrop ' + saved.code,
    network: 'DEMO', status: 'completed (demo)' });
  return { airdrop: { ...saved, demo: true, claimable: false }, credited: { asset, amount },
    demo: true, note: 'DEMO airdrop claimed: ' + amount + ' fictional ' + asset + ' credited.' };
}
async function listSupportTickets(db) {
  if (db) await ensureDb(db);
  const tickets = (await listEntity(db, 'supportTickets')).map(x => ({ ...x, demo: true }));
  return { tickets, items: tickets,
    stats: { total: tickets.length, open: tickets.filter(x => x.status === 'open').length,
      answered: tickets.filter(x => x.status === 'answered').length,
      closed: tickets.filter(x => x.status === 'closed').length },
    demo: true, note: 'DEMO support center — fictional tickets, no real support team.' };
}
async function createSupportTicket(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const subject = cleanText(input.subject, '', 160);
  const message = cleanText(input.message, '', 2000);
  if (!subject || !message) throw httpError('subject and message are required');
  const category = ['account', 'trading', 'wallet', 'security', 'other'].includes(String(input.category || '').toLowerCase())
    ? String(input.category).toLowerCase() : 'other';
  const nowIso = new Date().toISOString();
  const ticket = await saveEntity(db, 'supportTickets', { code: newCode('SUP'), category, subject, message,
    status: 'open', reply: null, created_at: nowIso, updated_at: nowIso });
  return { ticket: { ...ticket, demo: true }, demo: true, note: 'DEMO support ticket created (fictional).' };
}
async function updateSupportTicket(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const ticket = await findEntity(db, 'supportTickets', input.id != null ? input.id : input.code);
  if (!ticket) throw httpError('Support ticket not found', 404);
  if (input.reply != null && String(input.reply).trim()) {
    ticket.reply = cleanText(input.reply, '', 2000);
    if (ticket.status === 'open') ticket.status = 'answered';
  }
  if (input.status != null) {
    const st = String(input.status).toLowerCase();
    if (!['open', 'answered', 'closed'].includes(st)) throw httpError('status must be open, answered or closed');
    ticket.status = st;
  }
  ticket.updated_at = new Date().toISOString();
  const saved = await saveEntity(db, 'supportTickets', ticket);
  return { ticket: { ...saved, demo: true }, demo: true, note: 'DEMO support ticket updated (fictional).' };
}
async function listAddressBook(db) {
  if (db) await ensureDb(db);
  const addresses = (await listEntity(db, 'addressBook'))
    .filter(a => a.status !== 'removed').map(a => ({ ...a, demo: true }));
  return { addresses, items: addresses, stats: { total: addresses.length },
    demo: true, note: 'DEMO address book / withdrawal whitelist — fictional addresses, never send real crypto.' };
}
async function addAddress(db, input) {
  if (db) await ensureDb(db);
  input = input || {};
  const label = cleanText(input.label, '', 80);
  const address = cleanText(input.address, '', 200);
  if (!label || !address) throw httpError('label and address are required');
  const asset = validAsset(input.asset || 'USDT');
  const network = cleanText(input.network, 'DEMO', 40) || 'DEMO';
  const existing = (await listEntity(db, 'addressBook'))
    .find(a => a.status !== 'removed' && a.address === address && a.asset === asset);
  if (existing) throw httpError('That DEMO address is already in the address book', 409);
  const saved = await saveEntity(db, 'addressBook', { code: newCode('ADDR'), label, asset, network,
    address, status: 'whitelisted', created_at: new Date().toISOString() });
  return { address: { ...saved, demo: true }, demo: true, note: 'DEMO address whitelisted (fictional).' };
}
async function removeAddress(db, idOrCode) {
  if (db) await ensureDb(db);
  const item = await findEntity(db, 'addressBook', idOrCode);
  if (!item || item.status === 'removed') throw httpError('Address not found', 404);
  item.status = 'removed';
  const saved = await saveEntity(db, 'addressBook', item);
  return { address: { ...saved, demo: true }, removed: saved.code,
    demo: true, note: 'DEMO address removed from whitelist (fictional).' };
}
function calculateRisk(input) {
  input = input || {};
  const entry = Number(input.entryPrice != null ? input.entryPrice : input.entry);
  const stop = Number(input.stopPrice != null ? input.stopPrice : input.stop);
  const target = input.targetPrice != null || input.target != null
    ? Number(input.targetPrice != null ? input.targetPrice : input.target) : null;
  const accountSize = Number(input.accountSize) || 10000;
  const riskPct = Number(input.riskPct) || 1;
  const leverage = Math.min(125, Math.max(1, Number(input.leverage) || 1));
  const feePct = input.feePct != null ? Number(input.feePct) : 0.1;
  const side = String(input.side || 'long').toLowerCase() === 'short' ? 'short' : 'long';
  if (!(entry > 0) || !(stop > 0)) throw httpError('entryPrice and stopPrice must be positive');
  if (entry === stop) throw httpError('stopPrice must differ from entryPrice');
  if (side === 'long' && stop > entry) throw httpError('For a long, stopPrice should be below entryPrice');
  if (side === 'short' && stop < entry) throw httpError('For a short, stopPrice should be above entryPrice');
  if (!(accountSize > 0) || !(riskPct > 0) || riskPct > 100) throw httpError('accountSize and riskPct (0-100) are required');
  const riskAmount = accountSize * riskPct / 100;
  const perUnitRisk = Math.abs(entry - stop);
  const quantity = riskAmount / perUnitRisk;
  const notional = quantity * entry;
  const marginRequired = notional / leverage;
  const liquidationPrice = side === 'long' ? entry * (1 - 0.9 / leverage) : entry * (1 + 0.9 / leverage);
  const rewardAmount = target > 0 ? quantity * Math.abs(target - entry) : null;
  return { demo: true, note: 'DEMO calculator — approximate, educational only, not financial advice.',
    side, entryPrice: entry, stopPrice: stop, targetPrice: target > 0 ? target : null,
    accountSize, riskPct, riskAmount: round(riskAmount, 2), quantity: round(quantity, 8),
    notionalUsdt: round(notional, 2), leverage, marginRequired: round(marginRequired, 2),
    liquidationPrice: round(liquidationPrice, 6),
    stopDistancePct: round(perUnitRisk / entry * 100, 3),
    rewardAmount: rewardAmount == null ? null : round(rewardAmount, 2),
    riskRewardRatio: rewardAmount == null ? null : round(rewardAmount / riskAmount, 3),
    estimatedFeeUsdt: round(notional * feePct / 100, 2), feePct };
}
function marketOverview(markets) {
  const list = (markets || []).filter(m => m && isFinite(Number(m.price)));
  const totalVolume = list.reduce((a, m) => a + (Number(m.volume24h) || 0), 0);
  const sorted = [...list].sort((a, b) => (Number(b.change24h) || 0) - (Number(a.change24h) || 0));
  const slim = m => ({ symbol: m.symbol, base: m.base, name: m.name, price: m.price,
    change24h: m.change24h, volume24h: m.volume24h,
    volumeSharePct: totalVolume ? round((Number(m.volume24h) || 0) / totalVolume * 100, 2) : 0 });
  return { demo: true,
    note: 'Market overview from the same public/seed prices as Markets; volume share is share of listed 24h volume, not market-cap dominance. Trading is DEMO.',
    pairs: list.length,
    gainers: list.filter(m => Number(m.change24h) > 0).length,
    losers: list.filter(m => Number(m.change24h) < 0).length,
    flat: list.filter(m => Number(m.change24h) === 0).length,
    avgChange24h: list.length ? round(list.reduce((a, m) => a + (Number(m.change24h) || 0), 0) / list.length, 3) : 0,
    totalVolume24h: round(totalVolume, 2),
    topGainers: sorted.slice(0, 5).map(slim),
    topLosers: sorted.slice(-5).reverse().map(slim),
    heatmap: [...list].sort((a, b) => (Number(b.volume24h) || 0) - (Number(a.volume24h) || 0)).map(slim) };
}


// ---- Portfolio allocation / rebalance planner, trade journal, recurring DCA (DEMO) ----
async function portfolioAllocation(db, markets) {
  const wallet = await getWallet(db, markets);
  const total = wallet.totalUsd || 0;
  const holdings = wallet.assets.filter(a => a.valueUsd > 0).map(a => ({
    asset: a.asset, total: a.total, available: a.available, locked: a.locked,
    priceUsd: a.priceUsd, valueUsd: a.valueUsd,
    weightPct: total ? round(a.valueUsd / total * 100, 2) : 0,
    lockedPct: a.total ? round(a.locked / a.total * 100, 2) : 0
  })).sort((a, b) => b.valueUsd - a.valueUsd);
  const hhi = round(holdings.reduce((s, h) => s + (h.weightPct / 100) ** 2, 0), 4);
  const stable = holdings.filter(h => h.asset === 'USDT').reduce((s, h) => s + h.weightPct, 0);
  return { demo: true, note: 'DEMO allocation from fictional wallet balances at current public/seed prices. Educational only, not financial advice.',
    totalUsd: total, availableUsd: wallet.availableUsd, lockedUsd: wallet.lockedUsd,
    holdings, assetCount: holdings.length,
    largest: holdings[0] || null, stablecoinPct: round(stable, 2),
    concentrationHhi: hhi,
    concentration: hhi >= 0.5 ? 'high' : hhi >= 0.25 ? 'medium' : 'low' };
}
async function planRebalance(db, markets, input) {
  input = input || {};
  let targets = input.targets;
  if (typeof targets === 'string') { try { targets = JSON.parse(targets); } catch (e) { throw httpError('targets must be a JSON object like {"BTC":50,"ETH":30,"USDT":20}'); } }
  if (!targets || typeof targets !== 'object' || Array.isArray(targets) || !Object.keys(targets).length)
    targets = { BTC: 50, ETH: 30, USDT: 20 };
  const clean = {};
  for (const [k, v] of Object.entries(targets)) {
    const asset = validAsset(k); const pct = Number(v);
    if (!(pct >= 0) || pct > 100) throw httpError('Target for ' + asset + ' must be 0-100');
    clean[asset] = pct;
  }
  const sum = Object.values(clean).reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 100) > 0.01) throw httpError('Targets must add up to 100% (got ' + round(sum, 2) + '%)');
  const alloc = await portfolioAllocation(db, markets);
  const byAsset = Object.fromEntries(alloc.holdings.map(h => [h.asset, h]));
  const assets = [...new Set([...Object.keys(clean), ...alloc.holdings.map(h => h.asset)])];
  const moves = assets.map(asset => {
    const cur = byAsset[asset] || { valueUsd: 0, weightPct: 0, priceUsd: priceOf(markets, asset) };
    const targetPct = clean[asset] || 0;
    const targetUsd = round(alloc.totalUsd * targetPct / 100, 2);
    const deltaUsd = round(targetUsd - cur.valueUsd, 2);
    return { asset, currentPct: cur.weightPct, targetPct, currentUsd: cur.valueUsd, targetUsd,
      deltaUsd, action: Math.abs(deltaUsd) < 1 ? 'hold' : deltaUsd > 0 ? 'buy' : 'sell',
      quantity: cur.priceUsd ? round(Math.abs(deltaUsd) / cur.priceUsd, 8) : 0 };
  }).sort((a, b) => Math.abs(b.deltaUsd) - Math.abs(a.deltaUsd));
  return { demo: true, note: 'DEMO rebalance PLAN only — no orders are placed. Review before any demo trade; not financial advice.',
    totalUsd: alloc.totalUsd, targets: clean, moves,
    turnoverUsd: round(moves.filter(m => m.deltaUsd > 0).reduce((s, m) => s + m.deltaUsd, 0), 2),
    allocation: alloc };
}
async function listTradeJournal(db) {
  if (db) await ensureDb(db);
  const entries = (await listEntity(db, 'tradeJournal')).map(x => ({ ...x, demo: true }));
  const closed = entries.filter(e => e.status === 'closed' && e.pnlUsdt != null);
  return { entries, items: entries,
    stats: { total: entries.length, open: entries.filter(e => e.status === 'open').length,
      closed: closed.length, wins: closed.filter(e => e.pnlUsdt > 0).length,
      winRatePct: closed.length ? round(closed.filter(e => e.pnlUsdt > 0).length / closed.length * 100, 1) : null,
      totalPnlUsdt: round(closed.reduce((s, e) => s + (Number(e.pnlUsdt) || 0), 0), 2),
      avgRating: entries.length ? round(entries.reduce((s, e) => s + (Number(e.rating) || 0), 0) / entries.length, 2) : null },
    demo: true, note: 'DEMO trade journal — paper-trading notes only, not financial advice.' };
}
function cleanJournal(input, base) {
  input = input || {}; base = base || {};
  const coin = coinBySymbol(input.symbol || base.symbol || 'BTCUSDT');
  if (!coin) throw httpError('Unknown symbol: ' + input.symbol, 404);
  const rating = input.rating != null ? Math.round(Number(input.rating)) : (base.rating || 3);
  if (!(rating >= 1 && rating <= 5)) throw httpError('rating must be 1-5');
  const status = String(input.status || base.status || 'open').toLowerCase();
  if (!['open', 'closed'].includes(status)) throw httpError('status must be open or closed');
  return { symbol: symbolOf(coin),
    side: ['long', 'short'].includes(String(input.side || base.side || 'long').toLowerCase()) ? String(input.side || base.side || 'long').toLowerCase() : 'long',
    setup: cleanText(input.setup != null ? input.setup : base.setup, 'Demo setup', 120),
    thesis: cleanText(input.thesis != null ? input.thesis : base.thesis, '', 1000),
    emotion: cleanText(input.emotion != null ? input.emotion : base.emotion, 'calm', 40),
    rating, pnlUsdt: input.pnlUsdt != null && input.pnlUsdt !== '' ? round(Number(input.pnlUsdt), 2) : (base.pnlUsdt != null ? base.pnlUsdt : null),
    status, lesson: cleanText(input.lesson != null ? input.lesson : base.lesson, '', 1000) };
}
async function addJournalEntry(db, input) {
  if (db) await ensureDb(db);
  const nowIso = new Date().toISOString();
  const saved = await saveEntity(db, 'tradeJournal', { code: newCode('JRN'), ...cleanJournal(input), created_at: nowIso, updated_at: nowIso });
  return { entry: { ...saved, demo: true }, journal: await listTradeJournal(db), demo: true, note: 'DEMO journal entry saved.' };
}
async function updateJournalEntry(db, input) {
  if (db) await ensureDb(db); input = input || {};
  const item = await findEntity(db, 'tradeJournal', input.id != null ? input.id : input.code);
  if (!item) throw httpError('Journal entry not found', 404);
  const saved = await saveEntity(db, 'tradeJournal', { ...item, ...cleanJournal(input, item), updated_at: new Date().toISOString() });
  return { entry: { ...saved, demo: true }, journal: await listTradeJournal(db), demo: true, note: 'DEMO journal entry updated.' };
}
const DCA_DAYS = { daily: 1, weekly: 7, monthly: 30 };
async function listDcaPlans(db, markets) {
  if (db) await ensureDb(db);
  const now = Date.now();
  const plans = (await listEntity(db, 'dcaPlans')).map(p => {
    const price = markets ? priceOf(markets, p.asset) : (p.avgPrice || 0);
    const value = round((Number(p.totalAcquired) || 0) * price, 2);
    return { ...p, demo: true, due: p.status === 'active' && p.nextRunAt && new Date(p.nextRunAt).getTime() <= now,
      currentPrice: price, currentValueUsdt: value,
      pnlUsdt: round(value - (Number(p.totalInvested) || 0), 2) };
  });
  return { plans, items: plans,
    stats: { total: plans.length, active: plans.filter(p => p.status === 'active').length,
      due: plans.filter(p => p.due).length,
      totalInvested: round(plans.reduce((s, p) => s + (Number(p.totalInvested) || 0), 0), 2) },
    demo: true, note: 'DEMO recurring-buy plans — runs spend fictional USDT only, no real orders.' };
}
async function createDcaPlan(db, input) {
  if (db) await ensureDb(db); input = input || {};
  const asset = validAsset(input.asset || 'BTC');
  if (asset === 'USDT') throw httpError('Choose a non-USDT asset to accumulate');
  const amountUsdt = posAmount(input.amountUsdt != null ? input.amountUsdt : input.amount, 'amountUsdt');
  const frequency = String(input.frequency || 'weekly').toLowerCase();
  if (!DCA_DAYS[frequency]) throw httpError('frequency must be daily, weekly or monthly');
  const nowIso = new Date().toISOString();
  const saved = await saveEntity(db, 'dcaPlans', { code: newCode('DCA'), asset, symbol: asset + 'USDT',
    amountUsdt, frequency, status: 'active', nextRunAt: nowIso, lastRunAt: null,
    runs: 0, totalInvested: 0, totalAcquired: 0, avgPrice: null, created_at: nowIso });
  return { plan: { ...saved, demo: true, due: true }, demo: true, note: 'DEMO DCA plan created and due now — run it to simulate the first buy.' };
}
async function updateDcaPlan(db, input) {
  if (db) await ensureDb(db); input = input || {};
  const plan = await findEntity(db, 'dcaPlans', input.id != null ? input.id : input.code);
  if (!plan) throw httpError('DCA plan not found', 404);
  if (input.status != null) {
    const st = String(input.status).toLowerCase();
    if (!['active', 'paused'].includes(st)) throw httpError('status must be active or paused');
    plan.status = st;
  }
  if (input.amountUsdt != null) plan.amountUsdt = posAmount(input.amountUsdt, 'amountUsdt');
  if (input.frequency != null) {
    const f = String(input.frequency).toLowerCase();
    if (!DCA_DAYS[f]) throw httpError('frequency must be daily, weekly or monthly');
    plan.frequency = f;
  }
  const saved = await saveEntity(db, 'dcaPlans', plan);
  return { plan: { ...saved, demo: true }, demo: true, note: 'DEMO DCA plan updated.' };
}
async function runDcaPlan(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  const plan = await findEntity(db, 'dcaPlans', idOrCode);
  if (!plan) throw httpError('DCA plan not found', 404);
  if (plan.status !== 'active') throw httpError('DCA plan is paused — resume it first', 409);
  const price = priceOf(markets, plan.asset);
  if (!(price > 0)) throw httpError('No demo price for ' + plan.asset, 409);
  const amount = posAmount(plan.amountUsdt, 'amountUsdt');
  const qty = round(amount / price, 8);
  await debitAvailable(db, 'USDT', amount);
  await creditAvailable(db, plan.asset, qty);
  plan.runs = (Number(plan.runs) || 0) + 1;
  plan.totalInvested = round((Number(plan.totalInvested) || 0) + amount, 2);
  plan.totalAcquired = round((Number(plan.totalAcquired) || 0) + qty, 8);
  plan.avgPrice = plan.totalAcquired ? round(plan.totalInvested / plan.totalAcquired, 6) : price;
  plan.lastRunAt = new Date().toISOString();
  plan.nextRunAt = new Date(Date.now() + DCA_DAYS[plan.frequency] * 864e5).toISOString();
  const saved = await saveEntity(db, 'dcaPlans', plan);
  await addTransaction(db, { kind: 'dca_buy', asset: plan.asset, amount: qty,
    address: 'DEMO DCA plan ' + saved.code + ' (' + amount + ' USDT @ ' + round(price, 6) + ')',
    network: 'DEMO', status: 'completed (demo)' });
  return { plan: { ...saved, demo: true }, bought: { asset: plan.asset, quantity: qty, price, spentUsdt: amount },
    demo: true, note: 'DEMO DCA run: fictional USDT spent, no real order placed.' };
}

// ---- Screener, correlation, stress test, TWAP algo orders (DEMO) ----
function marketScreener(markets, input) {
  input = input || {};
  const sort = ['momentum', 'volatility', 'volume', 'change7d'].includes(String(input.sort)) ? String(input.sort) : 'momentum';
  const minChange = input.minChange24h != null && input.minChange24h !== '' ? Number(input.minChange24h) : null;
  const minVolume = input.minVolume24h != null && input.minVolume24h !== '' ? Number(input.minVolume24h) : null;
  const rows = (markets || []).filter(m => m && isFinite(Number(m.price))).map(m => {
    const rangePct = m.price ? Math.abs((Number(m.high24h) || m.price) - (Number(m.low24h) || m.price)) / m.price * 100 : 0;
    const momentum = round((Number(m.change1h) || 0) * 2 + (Number(m.change24h) || 0) + (Number(m.change7d) || 0) / 3, 3);
    return { symbol: m.symbol, base: m.base, name: m.name, price: m.price, change1h: m.change1h, change24h: m.change24h,
      change7d: m.change7d, volume24h: m.volume24h, marketCap: m.marketCap, range24hPct: round(rangePct, 3),
      volatilityScore: round(rangePct + Math.abs(Number(m.change24h) || 0), 3), momentumScore: momentum, demo: true };
  }).filter(r => (minChange == null || !isFinite(minChange) || r.change24h >= minChange) &&
    (minVolume == null || !isFinite(minVolume) || r.volume24h >= minVolume));
  const key = { momentum: 'momentumScore', volatility: 'volatilityScore', volume: 'volume24h', change7d: 'change7d' }[sort];
  rows.sort((a, b) => (Number(b[key]) || 0) - (Number(a[key]) || 0));
  const limit = Math.min(15, Math.max(1, parseInt(input.limit, 10) || 15));
  return { demo: true, sort, count: Math.min(rows.length, limit), totalMatched: rows.length, rows: rows.slice(0, limit),
    note: 'DEMO screener from public/seed prices. Momentum = 2×1h + 24h + 7d/3; volatility = 24h range% + |24h change|. Educational only, not financial advice.' };
}
function pearson(a, b) {
  const n = Math.min(a.length, b.length); if (n < 3) return null;
  const ma = a.slice(0, n).reduce((s, x) => s + x, 0) / n, mb = b.slice(0, n).reduce((s, x) => s + x, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { num += (a[i] - ma) * (b[i] - mb); da += (a[i] - ma) ** 2; db += (b[i] - mb) ** 2; }
  return da && db ? round(num / Math.sqrt(da * db), 3) : null;
}
function correlationMatrix(markets, input) {
  input = input || {};
  let bases = Array.isArray(input.assets) ? input.assets : String(input.assets || 'BTC,ETH,BNB,SOL,XRP').split(',');
  bases = [...new Set(bases.map(x => String(x).trim().toUpperCase().replace(/USDT$/, '')).filter(Boolean))].slice(0, 8);
  if (bases.length < 2) bases = ['BTC', 'ETH', 'BNB', 'SOL', 'XRP'];
  const series = {};
  for (const base of bases) {
    const m = (markets || []).find(x => x.base === base);
    if (!m) throw httpError('Unknown asset: ' + base, 404);
    const pts = (m.sparkline || []).map(Number).filter(x => x > 0);
    series[base] = pts.slice(1).map((p, i) => (p / pts[i] - 1) * 100);
  }
  const matrix = bases.map(a => bases.map(b => a === b ? 1 : pearson(series[a], series[b])));
  const pairs = [];
  bases.forEach((a, i) => bases.forEach((b, j) => { if (j > i) pairs.push({ pair: a + '/' + b, correlation: matrix[i][j] }); }));
  pairs.sort((x, y) => Math.abs(y.correlation || 0) - Math.abs(x.correlation || 0));
  return { demo: true, assets: bases, matrix, pairs,
    mostCorrelated: pairs[0] || null, leastCorrelated: pairs[pairs.length - 1] || null,
    samplePoints: Math.min(...bases.map(b => series[b].length)),
    note: 'DEMO correlation of sparkline returns (public/seed sample, small window) — indicative only, not financial advice.' };
}
async function portfolioStressTest(db, markets, input) {
  input = input || {};
  const alloc = await portfolioAllocation(db, markets);
  let shocks = input.shocks;
  if (typeof shocks === 'string') { try { shocks = JSON.parse(shocks); } catch (e) { throw httpError('shocks must be a JSON object like {"BTC":-30,"ETH":-40}'); } }
  const scenarios = [];
  const run = (name, shockFor) => {
    const rows = alloc.holdings.map(h => {
      const pct = h.asset === 'USDT' ? 0 : shockFor(h.asset);
      const stressed = round(h.valueUsd * (1 + pct / 100), 2);
      return { asset: h.asset, weightPct: h.weightPct, valueUsd: h.valueUsd, shockPct: pct, stressedUsd: stressed, changeUsd: round(stressed - h.valueUsd, 2) };
    });
    const total = round(rows.reduce((s, r) => s + r.stressedUsd, 0), 2);
    scenarios.push({ name, totalUsd: total, changeUsd: round(total - alloc.totalUsd, 2),
      changePct: alloc.totalUsd ? round((total - alloc.totalUsd) / alloc.totalUsd * 100, 2) : 0, rows });
  };
  run('Mild dip (non-stable -10%)', () => -10);
  run('Crash (non-stable -30%)', () => -30);
  run('Severe crash (non-stable -50%)', () => -50);
  run('Rally (non-stable +25%)', () => 25);
  if (shocks && typeof shocks === 'object' && Object.keys(shocks).length) {
    const clean = {};
    for (const [k, v] of Object.entries(shocks)) { const a = validAsset(k); const pct = Number(v);
      if (!isFinite(pct) || pct < -100 || pct > 1000) throw httpError('Shock for ' + a + ' must be -100 to 1000'); clean[a] = pct; }
    run('Custom shocks', a => clean[a] != null ? clean[a] : 0);
  }
  return { demo: true, totalUsd: alloc.totalUsd, stablecoinPct: alloc.stablecoinPct, scenarios,
    note: 'DEMO stress test on fictional wallet at current prices. USDT held flat; no orders placed. Not financial advice.' };
}
function enrichAlgo(o) {
  return { ...o, demo: true, sliceUsdt: o.slices ? round(o.totalUsdt / o.slices, 2) : 0,
    remainingSlices: Math.max(0, (Number(o.slices) || 0) - (Number(o.executedSlices) || 0)),
    progressPct: o.slices ? round((Number(o.executedSlices) || 0) / o.slices * 100, 1) : 0,
    due: o.status === 'active' && o.nextRunAt && new Date(o.nextRunAt).getTime() <= Date.now() };
}
async function listAlgoOrders(db) {
  if (db) await ensureDb(db);
  const orders = (await listEntity(db, 'algoOrders')).map(enrichAlgo);
  return { orders, items: orders, stats: { total: orders.length,
      active: orders.filter(o => o.status === 'active').length, due: orders.filter(o => o.due).length,
      executedUsdt: round(orders.reduce((s, o) => s + (Number(o.executedUsdt) || 0), 0), 2) },
    demo: true, note: 'DEMO TWAP algo orders — slices execute only when run, against fictional balances. No real orders.' };
}
async function createAlgoOrder(db, input) {
  if (db) await ensureDb(db); input = input || {};
  const coin = coinBySymbol(input.symbol || ((input.asset || 'BTC') + 'USDT'));
  if (!coin) throw httpError('Unknown symbol: ' + input.symbol, 404);
  const side = String(input.side || 'buy').toLowerCase();
  if (!['buy', 'sell'].includes(side)) throw httpError('side must be buy or sell');
  const totalUsdt = posAmount(input.totalUsdt != null ? input.totalUsdt : input.amount, 'totalUsdt');
  const slices = Math.round(Number(input.slices) || 5);
  if (!(slices >= 2 && slices <= 50)) throw httpError('slices must be 2-50');
  const intervalMins = Math.round(Number(input.intervalMins) || 60);
  if (!(intervalMins >= 1 && intervalMins <= 10080)) throw httpError('intervalMins must be 1-10080');
  const nowIso = new Date().toISOString();
  const saved = await saveEntity(db, 'algoOrders', { code: newCode('ALGO'), symbol: symbolOf(coin), asset: coin.base,
    side, algoType: 'twap', totalUsdt, slices, executedSlices: 0, intervalMins,
    executedUsdt: 0, executedQty: 0, avgPrice: null, status: 'active', nextRunAt: nowIso,
    created_at: nowIso, updated_at: nowIso });
  return { order: enrichAlgo(saved), algoOrders: await listAlgoOrders(db), demo: true,
    note: 'DEMO TWAP created and due now — run a slice to simulate the first execution. Funds are checked per slice, not locked.' };
}
async function runAlgoSlice(db, idOrCode, markets) {
  if (db) await ensureDb(db);
  const o = await findEntity(db, 'algoOrders', idOrCode);
  if (!o) throw httpError('Algo order not found', 404);
  if (o.status !== 'active') throw httpError('Algo order is ' + o.status, 409);
  const price = priceOf(markets, o.asset);
  if (!(price > 0)) throw httpError('No demo price for ' + o.asset, 409);
  const remaining = Math.max(0, o.slices - o.executedSlices);
  if (!remaining) { o.status = 'completed'; const s = await saveEntity(db, 'algoOrders', o);
    return { order: enrichAlgo(s), demo: true, note: 'DEMO TWAP already fully executed.' }; }
  const sliceUsdt = remaining === 1 ? round(o.totalUsdt - o.executedUsdt, 2) : round(o.totalUsdt / o.slices, 2);
  const qty = round(sliceUsdt / price, 8);
  if (o.side === 'buy') { await debitAvailable(db, 'USDT', sliceUsdt); await creditAvailable(db, o.asset, qty); }
  else { await debitAvailable(db, o.asset, qty); await creditAvailable(db, 'USDT', sliceUsdt); }
  o.executedSlices += 1; o.executedUsdt = round(o.executedUsdt + sliceUsdt, 2);
  o.executedQty = round(o.executedQty + qty, 8);
  o.avgPrice = o.executedQty ? round(o.executedUsdt / o.executedQty, 6) : price;
  o.updated_at = new Date().toISOString();
  o.status = o.executedSlices >= o.slices ? 'completed' : 'active';
  o.nextRunAt = o.status === 'active' ? new Date(Date.now() + o.intervalMins * 60000).toISOString() : null;
  const saved = await saveEntity(db, 'algoOrders', o);
  await addTransaction(db, { kind: 'algo_twap_' + o.side, asset: o.asset, amount: qty,
    address: 'DEMO TWAP ' + saved.code + ' slice ' + o.executedSlices + '/' + o.slices + ' (' + sliceUsdt + ' USDT @ ' + round(price, 6) + ')',
    network: 'DEMO', status: 'completed (demo)' });
  return { order: enrichAlgo(saved), slice: { sliceUsdt, quantity: qty, price, side: o.side },
    algoOrders: await listAlgoOrders(db), demo: true, note: 'DEMO TWAP slice simulated against fictional balances.' };
}
async function cancelAlgoOrder(db, idOrCode) {
  if (db) await ensureDb(db);
  const o = await findEntity(db, 'algoOrders', idOrCode);
  if (!o) throw httpError('Algo order not found', 404);
  if (o.status !== 'active') throw httpError('Algo order is ' + o.status, 409);
  o.status = 'cancelled'; o.nextRunAt = null; o.updated_at = new Date().toISOString();
  const saved = await saveEntity(db, 'algoOrders', o);
  return { order: enrichAlgo(saved), algoOrders: await listAlgoOrders(db), demo: true,
    note: 'DEMO TWAP cancelled; executed slices stay in the fictional wallet, remaining slices will not run.' };
}

// ---- Audit 4: indicators / trade-cost / exit ladder (DEMO, read-only calculators) ----
function smaOf(vals,n){ if(vals.length<n) return null; const s=vals.slice(-n); return round(s.reduce((a,b)=>a+b,0)/n,6); }
function emaOf(vals,n){ if(!vals.length) return null; const k=2/(n+1); let e=vals[0];
  for(let i=1;i<vals.length;i++) e=vals[i]*k+e*(1-k); return round(e,6); }
function technicalIndicators(candles, input){
  input=input||{};
  const closes=(candles||[]).map(c=>Number(c&&c.close)).filter(v=>v>0);
  if(closes.length<15) throw httpError('Not enough candles for indicators (need 15+)',409);
  let gains=0,losses=0; const period=14, start=closes.length-period;
  for(let i=start;i<closes.length;i++){ const d=closes[i]-closes[i-1];
    if(d>0) gains+=d; else losses-=d; }
  const rsi=losses===0?100:round(100-100/(1+(gains/period)/(losses/period)),2);
  const sma20=smaOf(closes,20), sma50=smaOf(closes,50);
  const ema12=emaOf(closes,12), ema26=emaOf(closes,26);
  const macd=(ema12!=null&&ema26!=null)?round(ema12-ema26,6):null;
  const last=closes[closes.length-1];
  const trend=sma20==null?'unknown (demo)':last>sma20&&(!sma50||sma20>=sma50)?'uptrend (demo)':
    last<sma20&&(!sma50||sma20<=sma50)?'downtrend (demo)':'sideways (demo)';
  return { demo:true, candles:closes.length, lastClose:last, rsi14:rsi,
    rsiZone:rsi>=70?'overbought (demo)':rsi<=30?'oversold (demo)':'neutral (demo)',
    sma20, sma50, ema12, ema26, macd, trend,
    note:'DEMO indicators from public/seed candles. Not financial advice; no orders placed.' };
}
function estimateTradeCost(book, input){
  input=input||{};
  const side=String(input.side||'buy').toLowerCase()==='sell'?'sell':'buy';
  const amountUsdt=Number(input.amountUsdt!=null?input.amountUsdt:input.amount);
  const feePct=input.feePct!=null?Math.min(5,Math.max(0,Number(input.feePct)||0)):0.1;
  if(!(amountUsdt>0)) throw httpError('amountUsdt must be positive');
  const levels=(side==='buy'?(book&&book.asks):(book&&book.bids))||[];
  if(!levels.length||!(levels[0].price>0)) throw httpError('No order book levels available',409);
  const best=Number(levels[0].price); let remaining=amountUsdt, qty=0, spent=0, used=0;
  for(const lv of levels){ if(remaining<=0) break; const price=Number(lv.price), avail=Number(lv.amount)*price;
    if(!(price>0)||!(avail>0)) continue; const take=Math.min(remaining,avail);
    qty+=take/price; spent+=take; remaining-=take; used++; }
  const filled=amountUsdt-remaining, avg=qty?spent/qty:best;
  const slippagePct=best?Math.abs(avg-best)/best*100:0, fee=filled*feePct/100;
  return { demo:true, side, symbol:(book&&book.symbol)||null, requestedUsdt:round(amountUsdt,2),
    filledUsdt:round(filled,2), unfilledUsdt:round(remaining,2), quantity:round(qty,8),
    bestPrice:best, avgPrice:round(avg,6), slippagePct:round(slippagePct,4),
    feePct, estimatedFeeUsdt:round(fee,4), totalCostUsdt:round(filled+fee,2), levelsUsed:used,
    note:'DEMO estimate walking the public/simulated order book. No order placed.' };
}
function planExitLevels(input){
  input=input||{};
  const entry=Number(input.entryPrice!=null?input.entryPrice:input.entry);
  const quantity=Number(input.quantity);
  const side=String(input.side||'long').toLowerCase()==='short'?'short':'long';
  const stopPct=input.stopPct!=null?Number(input.stopPct):5;
  let targets=Array.isArray(input.targetPcts)&&input.targetPcts.length?input.targetPcts:[5,10,20];
  targets=targets.map(Number).filter(v=>v>0&&v<=1000).slice(0,6);
  if(!(entry>0)||!(quantity>0)) throw httpError('entryPrice and quantity must be positive');
  if(!(stopPct>0&&stopPct<100)||!targets.length) throw httpError('stopPct 0-100 and targetPcts positive required');
  const dir=side==='long'?1:-1, share=round(100/targets.length,2);
  const levels=targets.map((pct,i)=>{ const price=entry*(1+dir*pct/100);
    const q=quantity/targets.length;
    return { level:i+1, targetPct:pct, price:round(price,6), sellSharePct:share,
      quantity:round(q,8), proceedsUsdt:round(price*q,2), pnlUsdt:round((price-entry)*dir*q,2) }; });
  const stopPrice=entry*(1-dir*stopPct/100);
  return { demo:true, side, entryPrice:entry, quantity, notionalUsdt:round(entry*quantity,2),
    stopPct, stopPrice:round(stopPrice,6), maxLossUsdt:round(Math.abs(entry-stopPrice)*quantity,2),
    levels, totalPnlIfAllHitUsdt:round(levels.reduce((s,l)=>s+l.pnlUsdt,0),2),
    note:'DEMO exit ladder calculator only. No orders placed.' };
}

// ---- Combined extras ----
async function getExtras(db, markets) {
  if (db) await ensureDb(db);
  // Futures/options/margin first: they may liquidate/auto-settle, and VIP/tax
  // read the resulting closed positions.
  const [futures, options, margin] = await Promise.all([
    listFutures(db, markets), listOptions(db, markets), listMargin(db, markets)
  ]);
  const [earn, p2p, convertHistory, nfts, launchpad, copy, bots, referralFull, fg,
    loans, pay, web3, academy, vip, apiKeys, subAccounts, tax] = await Promise.all([
    listEarn(db), listP2P(db), listConvertHistory(db),
    listNfts(db), listLaunchpad(db), listCopyTrading(db), listBots(db), getReferral(db), getFearGreed(),
    listLoans(db, markets), listPay(db), listWeb3(db, markets), listAcademy(db),
    getVip(db), listApiKeys(db), listSubAccounts(db, markets), getTaxReport(db, markets)
  ]);
  const [advBots, futuresGrid, dual, sharkFin, mining, otc, giftCards, redPackets, square, announcements,
    airdrops, support, addressBook, tradeJournal, dcaPlans, allocation, algoOrders] =
    await Promise.all([
      listAdvBots(db, markets), listFuturesGrid(db, markets), listDual(db),
      listSharkFin(db, markets), listMining(db, markets), listOtc(db),
      listGiftCards(db), listRedPackets(db), listSquare(db), listAnnouncements(db),
      listAirdrops(db), listSupportTickets(db), listAddressBook(db),
      listTradeJournal(db), listDcaPlans(db, markets), portfolioAllocation(db, markets), listAlgoOrders(db)
    ]);
  return {
    advBots, futuresGrid, dual, sharkFin, mining, otc, giftCards, redPackets, square, announcements,
    airdrops, support, addressBook, tradeJournal, dcaPlans, allocation, algoOrders,
    screener: marketScreener(markets), correlation: correlationMatrix(markets),
    marketOverview: marketOverview(markets),
    futures: { positions: futures.positions, stats: futures.stats },
    earn: { products: earn.products, positions: earn.positions },
    p2p: { offers: p2p.offers, orders: p2p.orders },
    convert: { history: convertHistory.history },
    nfts: { listings: nfts.listings, owned: nfts.owned },
    launchpad: { projects: launchpad.projects, subscriptions: launchpad.subscriptions },
    copy: { traders: copy.traders, follows: copy.follows },
    bots: { bots: bots.bots },
    referral: referralFull.referral,
    options: { positions: options.positions, stats: options.stats },
    margin: { positions: margin.positions, stats: margin.stats, interestRateDaily: margin.interestRateDaily },
    loans: { loans: loans.loans, products: loans.products, stats: loans.stats },
    pay: { card: pay.card, transactions: pay.transactions, merchants: pay.merchants, stats: pay.stats },
    web3: { wallets: web3.wallets, transactions: web3.transactions, dapps: web3.dapps, totalBalanceUsd: web3.totalBalanceUsd },
    academy: { lessons: academy.lessons, progress: academy.progress, stats: academy.stats },
    vip,
    apiKeys: { keys: apiKeys.keys, stats: apiKeys.stats },
    subAccounts: { accounts: subAccounts.accounts, stats: subAccounts.stats },
    tax: { summary: tax.summary, byAsset: tax.byAsset, rows: tax.rows, csv: tax.csv },
    fearGreed: fg.fearGreed,
    fearGreedNote: fg.note || null,
    demo: true, disclaimer: DISCLAIMER
  };
}

module.exports = {
  getPool, ensureDb, resetSeed, getSite, updateSite, mergeSite, DEFAULT_SITE, COINS, ASSETS,
  coinBySymbol, symbolOf, isAdmin, timingSafeEq, integrationsStatus, DISCLAIMER, redact, logApi, getApiLogs,
  getMarkets, seedMarkets, priceOf, getOrderbook, getKlines, getRecentTrades, getFearGreed,
  BINANCE_PUBLIC_BASES, fetchBinancePublic,
  getWallet, walletRows, listOrders, findOrder, placeOrder, cancelOrder, updateOrder, deleteOrder,
  listTrades, listTransactions, deposit, withdraw,
  listWatchlist, watchlistAction, listAlerts, createAlert, updateAlert, deleteAlert, listNews, bootstrap,
  getExtras, listFutures, openFuturesPosition, closeFuturesPosition,
  listEarn, stakeEarn, claimEarn, unstakeEarn,
  listP2P, createP2POffer, placeP2POrder, completeP2POrder, cancelP2POrder,
  convertQuoteCalc, listConvertHistory, convertAssets,
  listNfts, buyNft, sellNft, mintNft,
  listLaunchpad, subscribeLaunchpad,
  listCopyTrading, followTrader, unfollowTrader,
  listBots, createBot, stopBot,
  getReferral, inviteReferral, setReferralCode,
  listOptions, buyOption, settleOption,
  listMargin, openMargin, closeMargin,
  listLoans, borrowLoan, repayLoan,
  listPay, payMerchant, updateCard,
  listWeb3, web3Send, web3Receive,
  listAcademy, completeQuiz,
  getVip, listApiKeys, createApiKey, revokeApiKey,
  listSubAccounts, createSubAccount, transferSubAccount,
  getTaxReport,
  listAdvBots, createAdvBot, stopAdvBot, backtestBot,
  listFuturesGrid, createFuturesGrid, stopFuturesGrid,
  listDual, subscribeDual, settleDual,
  listSharkFin, subscribeSharkFin, settleSharkFin,
  listMining, addMiner, claimMining,
  listOtc, requestOtcQuote, acceptOtcQuote,
  listGiftCards, buyGiftCard, redeemGiftCard,
  listRedPackets, createRedPacket, claimRedPacket,
  listSquare, createSquarePost, likeSquarePost, followSquareUser,
  listAnnouncements, markAnnouncementRead,
  listAirdrops, claimAirdrop, listSupportTickets, createSupportTicket, updateSupportTicket,
  listAddressBook, addAddress, removeAddress, calculateRisk, marketOverview,
  portfolioAllocation, planRebalance, listTradeJournal, addJournalEntry, updateJournalEntry,
  listDcaPlans, createDcaPlan, updateDcaPlan, runDcaPlan,
  marketScreener, correlationMatrix, portfolioStressTest,
  listAlgoOrders, createAlgoOrder, runAlgoSlice, cancelAlgoOrder,
  technicalIndicators, estimateTradeCost, planExitLevels
};
