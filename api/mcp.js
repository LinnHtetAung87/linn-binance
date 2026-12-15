'use strict';
/* Linn Binance (DEMO) MCP server — JSON-RPC tools/list + tools/call.
   Fictional exchange: simulated orders/balances, no real trading.
   Write tools require the admin password (x-admin-password header or
   adminPassword argument) and fail closed when ADMIN_PASSWORD is unset. */
const B = require('./_binance');
const TOOLS = [
  { name: 'get_status', description: 'DEMO exchange status, site content, integrations and symbols', inputSchema: { type: 'object', properties: {} } },
  { name: 'get_markets', description: 'Crypto markets vs USDT (CoinGecko live public prices, seed fallback), optional search filter', inputSchema: { type: 'object', properties: { search: { type: 'string' }, force: { type: 'boolean' } } } },
  { name: 'get_orderbook', description: 'DEMO simulated order book (bids/asks/spread) for a symbol e.g. BTCUSDT', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, depth: { type: 'number' } } } },
  { name: 'get_klines', description: 'Candlestick chart data (CoinGecko OHLC, synthetic demo fallback) for symbol + interval 1m/5m/15m/30m/1h/4h/1d/1w', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, interval: { type: 'string' }, limit: { type: 'number' } } } },
  { name: 'list_orders', description: 'List DEMO orders, filter by status (open/filled/cancelled), symbol or side', inputSchema: { type: 'object', properties: { status: { type: 'string' }, symbol: { type: 'string' }, side: { type: 'string' }, limit: { type: 'number' } } } },
  { name: 'create_order', description: '(admin) Place a DEMO spot order: market fills instantly, non-crossing limit locks demo funds. No real trading.', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, side: { type: 'string', enum: ['buy', 'sell'] }, type: { type: 'string', enum: ['market', 'limit', 'stop_limit'] }, price: { type: 'number' }, amount: { type: 'number' }, total: { type: 'number' } }, required: ['symbol', 'side'] } },
  { name: 'cancel_order', description: '(admin) Cancel an open DEMO order by id or code, unlocking demo funds', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'list_trades', description: 'List DEMO trade fills, optional symbol filter', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, limit: { type: 'number' } } } },
  { name: 'get_wallet', description: 'DEMO wallet balances (available/locked, USD valuation) plus recent demo transactions', inputSchema: { type: 'object', properties: {} } },
  { name: 'deposit_demo', description: '(admin) Credit fictional demo funds to the wallet (no real deposit)', inputSchema: { type: 'object', properties: { asset: { type: 'string' }, amount: { type: 'number' } }, required: ['amount'] } },
  { name: 'withdraw_demo', description: '(admin) Record a fictional demo withdrawal to any demo address (no real funds move)', inputSchema: { type: 'object', properties: { asset: { type: 'string' }, amount: { type: 'number' }, address: { type: 'string' } }, required: ['amount', 'address'] } },
  { name: 'watchlist', description: 'List watchlist symbols, or (admin) add/remove/toggle a symbol', inputSchema: { type: 'object', properties: { op: { type: 'string', enum: ['list', 'add', 'remove', 'toggle'] }, symbol: { type: 'string' } } } },
  { name: 'price_alerts', description: 'List price alerts with triggered state, or (admin) create/update/toggle/delete an alert', inputSchema: { type: 'object', properties: { op: { type: 'string', enum: ['list', 'create', 'update', 'toggle', 'delete'] }, id: { type: 'number' }, symbol: { type: 'string' }, condition: { type: 'string', enum: ['above', 'below'] }, targetPrice: { type: 'number' }, note: { type: 'string' } } } },
  { name: 'get_news', description: 'Fictional DEMO crypto headlines (not real news or financial advice)', inputSchema: { type: 'object', properties: { limit: { type: 'number' } } } },
  { name: 'get_site_content', description: 'Get customer-site content/config (DEMO labelling is fixed)', inputSchema: { type: 'object', properties: {} } },
  { name: 'update_site_content', description: '(admin) Update customer-site content (merged over defaults; DEMO disclaimer cannot be removed)', inputSchema: { type: 'object', properties: { site: { type: 'object' } }, required: ['site'] } }
];
const ADMIN_TOOLS = new Set(['create_order', 'cancel_order', 'deposit_demo', 'withdraw_demo', 'update_site_content']);
function send(res, obj) { res.statusCode = 200; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); }
function rpcError(id, code, message) { return { jsonrpc: '2.0', id: id ?? null, error: { code, message } }; }
function ok(res, id, result) {
  return send(res, { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }], structuredContent: result } });
}
module.exports = async (req, res) => {
  let body = req.body && typeof req.body === 'object' ? req.body : null;
  if (!body) {
    let data = ''; for await (const c of req) data += c;
    try { body = JSON.parse(data || '{}'); } catch (e) { return send(res, rpcError(null, -32700, 'Parse error')); }
  }
  const id = body.id ?? null, method = body.method, params = body.params || {};
  try {
    if (method === 'initialize') return send(res, { jsonrpc: '2.0', id, result: { protocolVersion: '2024-11-05', serverInfo: { name: 'linn-binance-demo', version: '1.0.0' }, capabilities: { tools: {} } } });
    if (method === 'notifications/initialized') return send(res, { jsonrpc: '2.0', id, result: {} });
    if (method === 'ping') return send(res, { jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return send(res, { jsonrpc: '2.0', id, result: { tools: TOOLS } });
    if (method !== 'tools/call') return send(res, rpcError(id, -32601, 'Method not found: ' + method));
    const name = params.name, args = params.arguments || {};
    if (!TOOLS.some(t => t.name === name)) return send(res, rpcError(id, -32601, 'Unknown tool: ' + name));
    const needsAdmin = ADMIN_TOOLS.has(name) ||
      (name === 'watchlist' && args.op && args.op !== 'list') ||
      (name === 'price_alerts' && args.op && args.op !== 'list');
    if (needsAdmin && !B.isAdmin(req, args))
      return send(res, rpcError(id, -32001, process.env.ADMIN_PASSWORD
        ? 'Admin password required (x-admin-password header)'
        : 'ADMIN_PASSWORD not set (fail-closed)'));
    const db = B.getPool();
    if (db) await B.ensureDb(db);
    const reqArg = k => {
      if (args[k] == null || args[k] === '') throw Object.assign(new Error('Missing required argument: ' + k), { rpc: -32602 });
      return args[k];
    };
    let result;
    switch (name) {
      case 'get_status':
        result = { demo: true, disclaimer: B.DISCLAIMER, site: await B.getSite(db),
          integrations: B.integrationsStatus(), symbols: B.COINS.map(c => B.symbolOf(c)) };
        break;
      case 'get_markets': {
        const data = await B.getMarkets({ force: !!args.force });
        let markets = data.markets;
        if (args.search) {
          const q = String(args.search).toLowerCase();
          markets = markets.filter(m => (m.symbol + ' ' + m.pair + ' ' + m.name).toLowerCase().includes(q));
        }
        result = { demo: true, markets, source: data.source, cached: !!data.cached, fetchedAt: data.fetchedAt };
        break;
      }
      case 'get_orderbook': {
        const data = await B.getMarkets();
        result = B.getOrderbook(args.symbol || 'BTCUSDT', data.markets, args.depth);
        break;
      }
      case 'get_klines': {
        const data = await B.getMarkets();
        result = await B.getKlines(args.symbol || 'BTCUSDT', args.interval || '1h', args.limit, data.markets);
        break;
      }
      case 'list_orders':
        result = { demo: true, orders: await B.listOrders(db, args) };
        break;
      case 'create_order': {
        reqArg('symbol'); reqArg('side');
        const [data, site] = await Promise.all([B.getMarkets(), B.getSite(db)]);
        result = { ...await B.placeOrder(db, args, data.markets, site), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'cancel_order': {
        if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.cancelOrder(db, args.id != null ? args.id : args.code), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'list_trades':
        result = { demo: true, trades: await B.listTrades(db, args) };
        break;
      case 'get_wallet': {
        const data = await B.getMarkets();
        result = { wallet: await B.getWallet(db, data.markets), transactions: await B.listTransactions(db, 50) };
        break;
      }
      case 'deposit_demo': {
        reqArg('amount');
        const data = await B.getMarkets();
        result = { ...await B.deposit(db, args), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'withdraw_demo': {
        reqArg('amount'); reqArg('address');
        const data = await B.getMarkets();
        result = { ...await B.withdraw(db, args), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'watchlist': {
        const op = String(args.op || 'list').toLowerCase();
        result = op === 'list'
          ? { demo: true, watchlist: await B.listWatchlist(db) }
          : await B.watchlistAction(db, op, reqArg('symbol'));
        break;
      }
      case 'price_alerts': {
        const op = String(args.op || 'list').toLowerCase();
        const data = await B.getMarkets();
        if (op === 'list') result = { demo: true, alerts: await B.listAlerts(db, data.markets) };
        else if (op === 'create') result = await B.createAlert(db, args, data.markets);
        else if (op === 'update' || op === 'toggle') result = await B.updateAlert(db, reqArg('id'), op === 'toggle' ? { ...args, toggle: true } : args, data.markets);
        else if (op === 'delete') result = await B.deleteAlert(db, reqArg('id'));
        else throw Object.assign(new Error('Unknown price_alerts op: ' + op), { rpc: -32602 });
        break;
      }
      case 'get_news':
        result = { demo: true, note: 'Fictional demo headlines — not real news or financial advice.', news: await B.listNews(db, args.limit) };
        break;
      case 'get_site_content':
        result = { demo: true, site: await B.getSite(db) };
        break;
      case 'update_site_content':
        result = { demo: true, site: await B.updateSite(db, reqArg('site')) };
        break;
    }
    await B.logApi(db, 'POST', '/api/mcp', name, 200, '');
    return ok(res, id, result);
  } catch (e) {
    return send(res, rpcError(id, e.rpc || (e.status === 404 ? -32602 : -32603), e.message));
  }
};
module.exports.TOOLS = TOOLS;
