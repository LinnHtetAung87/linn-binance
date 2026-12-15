'use strict';
/* Linn Binance (DEMO) MCP server — JSON-RPC tools/list + tools/call.
   Fictional exchange: simulated orders/balances, no real trading.
   Write tools require the admin password (x-admin-password header or
   adminPassword argument) and fail closed when ADMIN_PASSWORD is unset. */
const B = require('./_binance');
const TOOLS = [
  { name: 'get_status', description: 'DEMO exchange status, site content, integrations and symbols', inputSchema: { type: 'object', properties: {} } },
  { name: 'get_markets', description: 'Crypto markets vs USDT (Binance public API primary live prices, CoinGecko fallback, seed fallback; trading is DEMO), optional search filter', inputSchema: { type: 'object', properties: { search: { type: 'string' }, force: { type: 'boolean' } } } },
  { name: 'get_orderbook', description: 'Order book bids/asks/spread for a symbol e.g. BTCUSDT (real Binance public depth primary, simulated demo fallback; trading is DEMO)', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, depth: { type: 'number' } } } },
  { name: 'get_klines', description: 'Candlestick chart data (Binance public klines primary, CoinGecko OHLC fallback, synthetic demo fallback) for symbol + interval 1m/5m/15m/30m/1h/4h/1d/1w', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, interval: { type: 'string' }, limit: { type: 'number' } } } },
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
  { name: 'update_site_content', description: '(admin) Update customer-site content (merged over defaults; DEMO disclaimer cannot be removed)', inputSchema: { type: 'object', properties: { site: { type: 'object' } }, required: ['site'] } },
  { name: 'get_futures', description: 'DEMO futures positions (long/short, leverage, liquidation price, unrealized PnL vs live mark price) and stats; auto-liquidates crossed positions', inputSchema: { type: 'object', properties: {} } },
  { name: 'open_futures_position', description: '(admin) Open a DEMO futures position: symbol, side long/short, leverage 1-50, margin USDT locked from demo wallet. No real trading.', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, side: { type: 'string', enum: ['long', 'short'] }, leverage: { type: 'number' }, margin: { type: 'number' } }, required: ['symbol', 'side', 'leverage', 'margin'] } },
  { name: 'close_futures_position', description: '(admin) Close an open DEMO futures position by id or code; margin + PnL (loss capped at margin) returned to demo wallet', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_earn', description: 'DEMO earn/staking products (asset, APY, minimum, term) and staking positions with accrued rewards', inputSchema: { type: 'object', properties: {} } },
  { name: 'stake_earn', description: '(admin) Stake demo funds into an earn product (available -> locked, simulated APY accrual)', inputSchema: { type: 'object', properties: { asset: { type: 'string' }, amount: { type: 'number' } }, required: ['asset', 'amount'] } },
  { name: 'unstake_earn', description: '(admin) Unstake a DEMO earn position by id or code; principal + accrued rewards returned to available balance', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_p2p', description: 'DEMO P2P merchant offers and orders (offer side sell = merchant selling USDT, you buy; buy = merchant buying, you sell)', inputSchema: { type: 'object', properties: {} } },
  { name: 'place_p2p_order', description: '(admin) Place a DEMO P2P order against an offer (offerId or offerCode, amount USDT); user sells lock USDT in demo escrow', inputSchema: { type: 'object', properties: { offerId: { type: 'number' }, offerCode: { type: 'string' }, amount: { type: 'number' } }, required: ['amount'] } },
  { name: 'convert', description: '(admin) DEMO convert/swap between assets (incl USDT) at live market rate with 0.1% simulated fee', inputSchema: { type: 'object', properties: { fromAsset: { type: 'string' }, toAsset: { type: 'string' }, amount: { type: 'number' } }, required: ['fromAsset', 'toAsset', 'amount'] } },
  { name: 'get_nfts', description: 'DEMO NFT marketplace listings and owned NFTs (fictional NFTs, demo USDT prices)', inputSchema: { type: 'object', properties: {} } },
  { name: 'buy_nft', description: '(admin) Buy a listed DEMO NFT by id or code with fictional USDT', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_launchpad', description: 'DEMO launchpad projects (token, price, hard cap, raised, participants, end time) and your subscriptions', inputSchema: { type: 'object', properties: {} } },
  { name: 'subscribe_launchpad', description: '(admin) Subscribe demo USDT to an active launchpad project (projectId or projectCode, amount); tokens = amount/price, no real tokens issued', inputSchema: { type: 'object', properties: { projectId: { type: 'number' }, projectCode: { type: 'string' }, amount: { type: 'number' } }, required: ['amount'] } },
  { name: 'get_copy_traders', description: 'DEMO copy-trading traders (30d ROI, win rate, followers, AUM, risk) and your follows', inputSchema: { type: 'object', properties: {} } },
  { name: 'follow_trader', description: '(admin) Follow a DEMO copy trader with a USDT allocation (available -> locked)', inputSchema: { type: 'object', properties: { traderId: { type: 'number' }, traderCode: { type: 'string' }, allocation: { type: 'number' } }, required: ['allocation'] } },
  { name: 'get_bots', description: 'DEMO trading bots (grid/DCA, investment, status, simulated profit)', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_bot', description: '(admin) Create a DEMO grid or DCA trading bot (type, symbol, investment USDT locked, optional params); no real orders placed', inputSchema: { type: 'object', properties: { type: { type: 'string', enum: ['grid', 'dca'] }, symbol: { type: 'string' }, investment: { type: 'number' }, params: { type: 'object' } }, required: ['type', 'symbol', 'investment'] } },
  { name: 'stop_bot', description: '(admin) Stop a running DEMO bot by id or code; investment + simulated profit returned to demo wallet', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_referral', description: 'DEMO referral profile: code, link, stats (total referrals, bonus USDT, commission rate) and referral entries', inputSchema: { type: 'object', properties: {} } },
  { name: 'get_fear_greed', description: 'Crypto Fear & Greed Index from alternative.me (live, cached 1h); null with note if unreachable, never fabricated', inputSchema: { type: 'object', properties: {} } }
];
const ADMIN_TOOLS = new Set(['create_order', 'cancel_order', 'deposit_demo', 'withdraw_demo', 'update_site_content',
  'open_futures_position', 'close_futures_position', 'stake_earn', 'unstake_earn', 'place_p2p_order',
  'convert', 'buy_nft', 'subscribe_launchpad', 'follow_trader', 'create_bot', 'stop_bot']);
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
        result = await B.getOrderbook(args.symbol || 'BTCUSDT', data.markets, args.depth);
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
      case 'get_futures': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, ...await B.listFutures(db, data.markets) };
        break;
      }
      case 'open_futures_position': {
        reqArg('symbol'); reqArg('side'); reqArg('leverage'); reqArg('margin');
        const data = await B.getMarkets();
        result = { ...await B.openFuturesPosition(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'close_futures_position': {
        if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.closeFuturesPosition(db, args.id != null ? args.id : args.code, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_earn':
        result = { demo: true, disclaimer: B.DISCLAIMER, ...await B.listEarn(db) };
        break;
      case 'stake_earn': {
        reqArg('asset'); reqArg('amount');
        const data = await B.getMarkets();
        result = { ...await B.stakeEarn(db, args),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'unstake_earn': {
        if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.unstakeEarn(db, args.id != null ? args.id : args.code),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_p2p':
        result = { demo: true, disclaimer: B.DISCLAIMER, ...await B.listP2P(db) };
        break;
      case 'place_p2p_order': {
        reqArg('amount');
        if (args.offerId == null && !args.offerCode) throw Object.assign(new Error('offerId or offerCode required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.placeP2POrder(db, args),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'convert': {
        reqArg('fromAsset'); reqArg('toAsset'); reqArg('amount');
        const data = await B.getMarkets();
        result = { ...await B.convertAssets(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_nfts':
        result = { demo: true, disclaimer: B.DISCLAIMER, ...await B.listNfts(db) };
        break;
      case 'buy_nft': {
        if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.buyNft(db, args.id != null ? args.id : args.code),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_launchpad':
        result = { demo: true, disclaimer: B.DISCLAIMER, ...await B.listLaunchpad(db) };
        break;
      case 'subscribe_launchpad': {
        reqArg('amount');
        if (args.projectId == null && !args.projectCode) throw Object.assign(new Error('projectId or projectCode required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.subscribeLaunchpad(db, args),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_copy_traders':
        result = { demo: true, disclaimer: B.DISCLAIMER, ...await B.listCopyTrading(db) };
        break;
      case 'follow_trader': {
        reqArg('allocation');
        if (args.traderId == null && !args.traderCode) throw Object.assign(new Error('traderId or traderCode required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.followTrader(db, args),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_bots':
        result = { demo: true, disclaimer: B.DISCLAIMER, ...await B.listBots(db) };
        break;
      case 'create_bot': {
        reqArg('type'); reqArg('symbol'); reqArg('investment');
        const data = await B.getMarkets();
        result = { ...await B.createBot(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'stop_bot': {
        if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.stopBot(db, args.id != null ? args.id : args.code, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_referral': {
        const r = await B.getReferral(db);
        result = { demo: true, disclaimer: B.DISCLAIMER, referral: r.referral,
          code: r.referral.code, link: r.referral.link, stats: r.referral.stats, referrals: r.referral.referrals };
        break;
      }
      case 'get_fear_greed': {
        const fg = await B.getFearGreed();
        result = { demo: true, disclaimer: B.DISCLAIMER, fearGreed: fg.fearGreed, note: fg.note || null, cached: !!fg.cached };
        break;
      }
    }
    await B.logApi(db, 'POST', '/api/mcp', name, 200, '');
    return ok(res, id, result);
  } catch (e) {
    return send(res, rpcError(id, e.rpc || (e.status === 404 ? -32602 : -32603), e.message));
  }
};
module.exports.TOOLS = TOOLS;
