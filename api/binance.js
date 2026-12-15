'use strict';
/* Linn Binance (DEMO) API — fictional exchange, simulated orders, no real trading.
   GET  /api/binance?action=status|site|bootstrap|markets|orderbook|klines|orders|trades|wallet|transactions|watchlist|alerts|news
   POST /api/binance  {action: createOrder|cancelOrder|updateOrder|deleteOrder|deposit|withdraw|
                       addWatchlist|removeWatchlist|toggleWatchlist|createAlert|updateAlert|deleteAlert|
                       updateSite|adminCheck|apiLogs|resetSeed, ...}
   All writes require the admin password (x-admin-password header or adminPassword
   body field) and fail closed when ADMIN_PASSWORD is not set. */
const B = require('./_binance');
function send(res, status, obj) { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); }
async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let data = ''; for await (const chunk of req) data += chunk;
  try { return JSON.parse(data || '{}'); } catch (e) { return {}; }
}
const WRITE_ACTIONS = new Set([
  'createOrder', 'placeOrder', 'cancelOrder', 'updateOrder', 'deleteOrder',
  'deposit', 'withdraw', 'addWatchlist', 'removeWatchlist', 'toggleWatchlist', 'watchlist',
  'createAlert', 'updateAlert', 'toggleAlert', 'deleteAlert', 'alerts',
  'updateSite', 'adminCheck', 'apiLogs', 'resetSeed'
]);
module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const body = req.method === 'POST' ? await readBody(req) : {};
  const query = Object.fromEntries(url.searchParams.entries());
  // Tolerate action values like "klines&symbol=BTCUSDT&interval=1h" (encoded whole).
  if (query.action && query.action.includes('&')) {
    const [name, rest] = query.action.split(/&(.*)/s);
    query.action = name;
    for (const [k, v] of new URLSearchParams(rest || '')) if (query[k] == null) query[k] = v;
  }
  const input = { ...query, ...body };
  const act = query.action || body.action || 'status';
  const db = B.getPool();
  try {
    if (db) await B.ensureDb(db);
    const admin = B.isAdmin(req, body);
    const needAdmin = () => {
      if (!admin) throw Object.assign(new Error(process.env.ADMIN_PASSWORD
        ? 'Admin password required (x-admin-password header)'
        : 'ADMIN_PASSWORD not set (fail-closed)'), { status: 401 });
    };
    // watchlist/alerts are readable via GET; only their mutations are gated.
    const isWrite = WRITE_ACTIONS.has(act) &&
      !((act === 'watchlist' || act === 'alerts') && req.method === 'GET' && !input.op);
    if (isWrite) needAdmin();

    let out;
    switch (act) {
      case 'status': {
        const site = await B.getSite(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, site, integrations: B.integrationsStatus(),
          admin: admin, symbols: B.COINS.map(c => B.symbolOf(c)) };
        break;
      }
      case 'site':
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, site: await B.getSite(db), integrations: B.integrationsStatus() };
        break;
      case 'bootstrap':
        out = await B.bootstrap(db);
        break;
      case 'markets': {
        const data = await B.getMarkets({ force: input.force === true || input.force === '1' });
        let markets = data.markets;
        if (input.search) {
          const q = String(input.search).toLowerCase();
          markets = markets.filter(m => (m.symbol + ' ' + m.pair + ' ' + m.name).toLowerCase().includes(q));
        }
        if (input.watchlist === true || input.watchlist === '1') {
          const wl = await B.listWatchlist(db);
          markets = markets.filter(m => wl.includes(m.symbol));
        }
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, markets, source: data.source,
          cached: !!data.cached, stale: !!data.stale, fetchedAt: data.fetchedAt, note: data.note || null };
        break;
      }
      case 'market': {
        const data = await B.getMarkets();
        const coin = B.coinBySymbol(input.symbol || 'BTCUSDT');
        if (!coin) throw Object.assign(new Error('Unknown symbol: ' + input.symbol), { status: 404 });
        out = { ok: true, demo: true, market: data.markets.find(m => m.base === coin.base), source: data.source };
        break;
      }
      case 'orderbook': {
        const data = await B.getMarkets();
        out = { ok: true, ...B.getOrderbook(input.symbol || 'BTCUSDT', data.markets, input.depth || input.limit) };
        break;
      }
      case 'klines':
      case 'chart': {
        const data = await B.getMarkets();
        out = { ok: true, ...await B.getKlines(input.symbol || 'BTCUSDT', input.interval || '1h', input.limit, data.markets) };
        break;
      }
      case 'orders':
        out = { ok: true, demo: true, orders: await B.listOrders(db, input) };
        break;
      case 'createOrder':
      case 'placeOrder': {
        const [data, site] = await Promise.all([B.getMarkets(), B.getSite(db)]);
        out = { ok: true, ...await B.placeOrder(db, input, data.markets, site),
          wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'cancelOrder': {
        const data = await B.getMarkets();
        out = { ok: true, ...await B.cancelOrder(db, input.id != null ? input.id : input.code),
          wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'updateOrder': {
        const [data, site] = await Promise.all([B.getMarkets(), B.getSite(db)]);
        out = { ok: true, ...await B.updateOrder(db, input.id != null ? input.id : input.code, input, data.markets, site),
          wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'deleteOrder':
        out = { ok: true, ...await B.deleteOrder(db, input.id != null ? input.id : input.code) };
        break;
      case 'trades':
        out = { ok: true, demo: true, trades: await B.listTrades(db, input) };
        break;
      case 'wallet': {
        const data = await B.getMarkets();
        out = { ok: true, wallet: await B.getWallet(db, data.markets), transactions: await B.listTransactions(db, input.limit) };
        break;
      }
      case 'transactions':
        out = { ok: true, demo: true, transactions: await B.listTransactions(db, input.limit) };
        break;
      case 'deposit': {
        const data = await B.getMarkets();
        out = { ok: true, ...await B.deposit(db, input), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'withdraw': {
        const data = await B.getMarkets();
        out = { ok: true, ...await B.withdraw(db, input), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'watchlist': {
        const op = String(input.op || (req.method === 'POST' ? 'toggle' : 'list')).toLowerCase();
        if (op === 'list') { out = { ok: true, demo: true, watchlist: await B.listWatchlist(db) }; break; }
        needAdmin();
        out = { ok: true, ...await B.watchlistAction(db, op, input.symbol) };
        break;
      }
      case 'addWatchlist': out = { ok: true, ...await B.watchlistAction(db, 'add', input.symbol) }; break;
      case 'removeWatchlist': out = { ok: true, ...await B.watchlistAction(db, 'remove', input.symbol) }; break;
      case 'toggleWatchlist': out = { ok: true, ...await B.watchlistAction(db, 'toggle', input.symbol) }; break;
      case 'alerts': {
        const op = String(input.op || (req.method === 'POST' ? 'create' : 'list')).toLowerCase();
        const data = await B.getMarkets();
        if (op === 'list') { out = { ok: true, demo: true, alerts: await B.listAlerts(db, data.markets) }; break; }
        needAdmin();
        if (op === 'create') out = { ok: true, ...await B.createAlert(db, input, data.markets) };
        else if (op === 'update' || op === 'toggle') out = { ok: true, ...await B.updateAlert(db, input.id, op === 'toggle' ? { ...input, toggle: true } : input, data.markets) };
        else if (op === 'delete') out = { ok: true, ...await B.deleteAlert(db, input.id) };
        else throw Object.assign(new Error('Unknown alerts op: ' + op), { status: 400 });
        break;
      }
      case 'createAlert': {
        const data = await B.getMarkets();
        out = { ok: true, ...await B.createAlert(db, input, data.markets) };
        break;
      }
      case 'updateAlert':
      case 'toggleAlert': {
        const data = await B.getMarkets();
        out = { ok: true, ...await B.updateAlert(db, input.id, act === 'toggleAlert' ? { ...input, toggle: true } : input, data.markets) };
        break;
      }
      case 'deleteAlert':
        out = { ok: true, ...await B.deleteAlert(db, input.id) };
        break;
      case 'news':
        out = { ok: true, demo: true, note: 'Fictional demo headlines — not real news or financial advice.',
          news: await B.listNews(db, input.limit) };
        break;
      case 'updateSite':
        out = { ok: true, demo: true, site: await B.updateSite(db, input.site || {}) };
        break;
      case 'adminCheck':
        out = { ok: true, demo: true, admin: true, integrations: B.integrationsStatus() };
        break;
      case 'apiLogs':
        out = { ok: true, demo: true, logs: await B.getApiLogs(db, input.limit) };
        break;
      case 'resetSeed': {
        const r = await B.resetSeed(db);
        out = { ok: true, demo: true, reset: true, ...r, bootstrap: await B.bootstrap(db) };
        break;
      }
      default:
        throw Object.assign(new Error('Unknown action: ' + act), { status: 400 });
    }
    await B.logApi(db, req.method, url.pathname, act, 200, JSON.stringify(B.redact(body)).slice(0, 300));
    return send(res, 200, out);
  } catch (e) {
    const status = e.status || 500;
    await B.logApi(db, req.method, url.pathname, act, status, e.message);
    return send(res, status, { ok: false, demo: true, error: e.message });
  }
};
