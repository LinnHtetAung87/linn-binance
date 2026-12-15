'use strict';
/* Linn Binance (DEMO) API — fictional exchange, simulated orders, no real trading.
   GET  /api/binance?action=status|site|bootstrap|markets|orderbook|klines|recentTrades|orders|trades|wallet|transactions|watchlist|alerts|news|
                       extras|futures|earn|p2p|convertQuote|convertHistory|nfts|launchpad|copyTrading|bots|referral|fearGreed|
                       options|margin|loans|pay|web3|academy|vip|apiKeys|subAccounts|taxReport|
                       advBots|futuresGrid|dual|sharkFin|mining|otc|giftCards|redPackets|square|announcements|airdrops|support|addressBook|marketOverview|riskCalc|allocation|tradeJournal|dcaPlans
   POST /api/binance  {action: createOrder|cancelOrder|updateOrder|deleteOrder|deposit|withdraw|
                       addWatchlist|removeWatchlist|toggleWatchlist|createAlert|updateAlert|deleteAlert|
                       updateSite|adminCheck|apiLogs|resetSeed|
                       openPosition|closePosition|stake|unstake|claimEarn|createP2POffer|placeP2POrder|
                       completeP2POrder|cancelP2POrder|convert|buyNft|sellNft|mintNft|subscribeLaunchpad|
                       followTrader|unfollowTrader|createBot|stopBot|inviteReferral|setReferralCode|
                       buyOption|settleOption|openMargin|closeMargin|borrowLoan|repayLoan|payMerchant|
                       updateCard|web3Send|web3Receive|completeQuiz|createApiKey|revokeApiKey|
                       createSubAccount|transferSubAccount|createAdvBot|stopAdvBot|backtestBot|createFuturesGrid|
                       stopFuturesGrid|subscribeDual|settleDual|subscribeSharkFin|settleSharkFin|addMiner|
                       claimMining|requestOtcQuote|acceptOtcQuote|buyGiftCard|redeemGiftCard|createRedPacket|
                       claimRedPacket|createSquarePost|likeSquarePost|followSquareUser|markAnnouncementRead|claimAirdrop|createSupportTicket|updateSupportTicket|addAddress|removeAddress|addJournalEntry|updateJournalEntry|createDcaPlan|updateDcaPlan|runDcaPlan|planRebalance}
   Market data: Binance public data mirror data-api.binance.vision primary
   (Singapore route, public data only, read-only) -> api.binance.com ->
   CoinGecko -> seed. No VPN/proxy evasion, no keys/orders.
   Futures/earn/P2P/convert/NFT/launchpad/copy/bots/referral/options/margin/
   loans/pay/web3/academy/VIP/API keys/sub-accounts/tax are all DEMO/simulated.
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
  'updateSite', 'adminCheck', 'apiLogs', 'resetSeed',
  'openPosition', 'closePosition', 'stake', 'unstake', 'claimEarn',
  'createP2POffer', 'placeP2POrder', 'completeP2POrder', 'cancelP2POrder',
  'convert', 'buyNft', 'sellNft', 'mintNft', 'subscribeLaunchpad',
  'followTrader', 'unfollowTrader', 'createBot', 'stopBot',
  'inviteReferral', 'setReferralCode',
  'buyOption', 'settleOption', 'openMargin', 'closeMargin', 'borrowLoan', 'repayLoan',
  'payMerchant', 'updateCard', 'web3Send', 'web3Receive', 'completeQuiz',
  'createApiKey', 'revokeApiKey', 'createSubAccount', 'transferSubAccount',
  'createAdvBot', 'stopAdvBot', 'backtestBot', 'createFuturesGrid', 'stopFuturesGrid',
  'subscribeDual', 'settleDual', 'subscribeSharkFin', 'settleSharkFin', 'addMiner', 'claimMining',
  'requestOtcQuote', 'acceptOtcQuote', 'buyGiftCard', 'redeemGiftCard', 'createRedPacket',
  'claimRedPacket', 'createSquarePost', 'likeSquarePost', 'followSquareUser', 'markAnnouncementRead',
  'claimAirdrop', 'createSupportTicket', 'updateSupportTicket', 'addAddress', 'removeAddress',
  'addJournalEntry', 'updateJournalEntry', 'createDcaPlan', 'updateDcaPlan', 'runDcaPlan',
  'createAlgoOrder', 'runAlgoSlice', 'cancelAlgoOrder'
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
    let marketsPromise = null;
    const marketsData = () => { if (!marketsPromise) marketsPromise = B.getMarkets(); return marketsPromise; };
    // Every extras write returns the named result + full extras + wallet.
    const extrasWrite = async result => {
      const data = await marketsData();
      return { ok: true, demo: true, disclaimer: B.DISCLAIMER, ...result,
        extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
    };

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
        out = { ok: true, ...await B.getOrderbook(input.symbol || 'BTCUSDT', data.markets, input.depth || input.limit) };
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
      case 'recentTrades':
        out = { ok: true, ...await B.getRecentTrades(input.symbol || 'BTCUSDT', input.limit) };
        break;
      case 'fearGreed': {
        const fg = await B.getFearGreed();
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, fearGreed: fg.fearGreed, note: fg.note || null, cached: !!fg.cached };
        break;
      }
      case 'extras': {
        const data = await marketsData();
        const extras = await B.getExtras(db, data.markets);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, extras,
          fearGreed: extras.fearGreed, fearGreedNote: extras.fearGreedNote,
          wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'futures': {
        const data = await marketsData();
        const r = await B.listFutures(db, data.markets);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, positions: r.positions, stats: r.stats, note: r.note };
        break;
      }
      case 'earn': {
        const r = await B.listEarn(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, products: r.products, positions: r.positions, note: r.note };
        break;
      }
      case 'p2p': {
        const r = await B.listP2P(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, offers: r.offers, orders: r.orders, note: r.note };
        break;
      }
      case 'convertQuote': {
        const data = await marketsData();
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, quote: B.convertQuoteCalc(input, data.markets) };
        break;
      }
      case 'convertHistory': {
        const r = await B.listConvertHistory(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, history: r.history };
        break;
      }
      case 'nfts': {
        const r = await B.listNfts(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, listings: r.listings, owned: r.owned, note: r.note };
        break;
      }
      case 'launchpad': {
        const r = await B.listLaunchpad(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, projects: r.projects, subscriptions: r.subscriptions, note: r.note };
        break;
      }
      case 'copyTrading': {
        const r = await B.listCopyTrading(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, traders: r.traders, follows: r.follows, note: r.note };
        break;
      }
      case 'bots': {
        const r = await B.listBots(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, bots: r.bots, note: r.note };
        break;
      }
      case 'referral': {
        const r = await B.getReferral(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, referral: r.referral,
          code: r.referral.code, link: r.referral.link, stats: r.referral.stats, referrals: r.referral.referrals };
        break;
      }
      case 'options': {
        const data = await marketsData();
        const r = await B.listOptions(db, data.markets);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          options: { positions: r.positions, stats: r.stats }, positions: r.positions, stats: r.stats, note: r.note };
        break;
      }
      case 'margin': {
        const data = await marketsData();
        const r = await B.listMargin(db, data.markets);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          margin: { positions: r.positions, stats: r.stats, interestRateDaily: r.interestRateDaily },
          positions: r.positions, stats: r.stats, interestRateDaily: r.interestRateDaily, note: r.note };
        break;
      }
      case 'loans': {
        const data = await marketsData();
        const r = await B.listLoans(db, data.markets);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          loans: { loans: r.loans, products: r.products, stats: r.stats },
          loanList: r.loans, products: r.products, stats: r.stats, note: r.note };
        break;
      }
      case 'pay': {
        const r = await B.listPay(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          pay: { card: r.card, transactions: r.transactions, merchants: r.merchants, stats: r.stats },
          card: r.card, transactions: r.transactions, merchants: r.merchants, stats: r.stats, note: r.note };
        break;
      }
      case 'web3': {
        const data = await marketsData();
        const r = await B.listWeb3(db, data.markets);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          web3: { wallets: r.wallets, transactions: r.transactions, dapps: r.dapps, totalBalanceUsd: r.totalBalanceUsd },
          wallets: r.wallets, transactions: r.transactions, dapps: r.dapps, totalBalanceUsd: r.totalBalanceUsd, note: r.note };
        break;
      }
      case 'academy': {
        const r = await B.listAcademy(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          academy: { lessons: r.lessons, progress: r.progress, stats: r.stats },
          lessons: r.lessons, progress: r.progress, stats: r.stats, note: r.note };
        break;
      }
      case 'vip': {
        const r = await B.getVip(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, vip: r,
          currentTier: r.currentTier, nextTier: r.nextTier, tiers: r.tiers,
          totalVolumeUsd: r.totalVolumeUsd, volumeBreakdown: r.volumeBreakdown,
          progressPercent: r.progressPercent, volumeToNextTierUsd: r.volumeToNextTierUsd, note: r.note };
        break;
      }
      case 'apiKeys': {
        const r = await B.listApiKeys(db);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          apiKeys: { keys: r.keys, stats: r.stats }, keys: r.keys, stats: r.stats, note: r.note };
        break;
      }
      case 'subAccounts': {
        const data = await marketsData();
        const r = await B.listSubAccounts(db, data.markets);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          subAccounts: { accounts: r.accounts, stats: r.stats },
          accounts: r.accounts, stats: r.stats, note: r.note };
        break;
      }
      case 'taxReport':
      case 'tax': {
        const data = await marketsData();
        const r = await B.getTaxReport(db, data.markets, input);
        const tax = { summary: r.summary, byAsset: r.byAsset, rows: r.rows, csv: r.csv };
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, tax, report: tax,
          summary: r.summary, byAsset: r.byAsset, rows: r.rows, csv: r.csv, note: r.note };
        break;
      }
      case 'buyOption': {
        const data = await marketsData();
        out = await extrasWrite(await B.buyOption(db, input, data.markets));
        break;
      }
      case 'settleOption': {
        const data = await marketsData();
        out = await extrasWrite(await B.settleOption(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'openMargin': {
        const data = await marketsData();
        out = await extrasWrite(await B.openMargin(db, input, data.markets));
        break;
      }
      case 'closeMargin': {
        const data = await marketsData();
        out = await extrasWrite(await B.closeMargin(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'borrowLoan': {
        const data = await marketsData();
        out = await extrasWrite(await B.borrowLoan(db, input, data.markets));
        break;
      }
      case 'repayLoan': {
        const data = await marketsData();
        out = await extrasWrite(await B.repayLoan(db, input, data.markets));
        break;
      }
      case 'payMerchant': {
        const data = await marketsData();
        out = await extrasWrite(await B.payMerchant(db, input, data.markets));
        break;
      }
      case 'updateCard':
        out = await extrasWrite(await B.updateCard(db, input));
        break;
      case 'web3Send': {
        const data = await marketsData();
        out = await extrasWrite(await B.web3Send(db, input, data.markets));
        break;
      }
      case 'web3Receive': {
        const data = await marketsData();
        out = await extrasWrite(await B.web3Receive(db, input, data.markets));
        break;
      }
      case 'completeQuiz':
        out = await extrasWrite(await B.completeQuiz(db, input));
        break;
      case 'createApiKey':
        out = await extrasWrite(await B.createApiKey(db, input));
        break;
      case 'revokeApiKey':
        out = await extrasWrite(await B.revokeApiKey(db, input.id != null ? input.id : input.code));
        break;
      case 'createSubAccount': {
        const data = await marketsData();
        out = await extrasWrite(await B.createSubAccount(db, input, data.markets));
        break;
      }
      case 'transferSubAccount': {
        const data = await marketsData();
        out = await extrasWrite(await B.transferSubAccount(db, input, data.markets));
        break;
      }
      case 'openPosition': {
        const data = await marketsData();
        out = await extrasWrite(await B.openFuturesPosition(db, input, data.markets));
        break;
      }
      case 'closePosition': {
        const data = await marketsData();
        out = await extrasWrite(await B.closeFuturesPosition(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'stake':
        out = await extrasWrite(await B.stakeEarn(db, input));
        break;
      case 'unstake':
        out = await extrasWrite(await B.unstakeEarn(db, input.id != null ? input.id : input.code));
        break;
      case 'claimEarn':
        out = await extrasWrite(await B.claimEarn(db, input.id != null ? input.id : input.code));
        break;
      case 'createP2POffer':
        out = await extrasWrite(await B.createP2POffer(db, input));
        break;
      case 'placeP2POrder':
        out = await extrasWrite(await B.placeP2POrder(db, input));
        break;
      case 'completeP2POrder':
        out = await extrasWrite(await B.completeP2POrder(db, input.id != null ? input.id : input.code));
        break;
      case 'cancelP2POrder':
        out = await extrasWrite(await B.cancelP2POrder(db, input.id != null ? input.id : input.code));
        break;
      case 'convert': {
        const data = await marketsData();
        out = await extrasWrite(await B.convertAssets(db, input, data.markets));
        break;
      }
      case 'buyNft':
        out = await extrasWrite(await B.buyNft(db, input.id != null ? input.id : input.code));
        break;
      case 'sellNft':
        out = await extrasWrite(await B.sellNft(db, input.id != null ? input.id : input.code, input));
        break;
      case 'mintNft':
        out = await extrasWrite(await B.mintNft(db, input));
        break;
      case 'subscribeLaunchpad':
        out = await extrasWrite(await B.subscribeLaunchpad(db, input));
        break;
      case 'followTrader':
        out = await extrasWrite(await B.followTrader(db, input));
        break;
      case 'unfollowTrader':
        out = await extrasWrite(await B.unfollowTrader(db, input.id != null ? input.id : input.code));
        break;
      case 'createBot': {
        const data = await marketsData();
        out = await extrasWrite(await B.createBot(db, input, data.markets));
        break;
      }
      case 'stopBot': {
        const data = await marketsData();
        out = await extrasWrite(await B.stopBot(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'inviteReferral':
        out = await extrasWrite(await B.inviteReferral(db, input));
        break;
      case 'setReferralCode':
        out = await extrasWrite(await B.setReferralCode(db, input));
        break;
      case 'airdrops':
      case 'support':
      case 'addressBook':
      case 'advBots':
      case 'futuresGrid':
      case 'dual':
      case 'sharkFin':
      case 'mining':
      case 'otc':
      case 'giftCards':
      case 'redPackets':
      case 'square':
      case 'announcements':
      case 'tradeJournal':
      case 'dcaPlans': {
        const data = await marketsData();
        const extras = await B.getExtras(db, data.markets);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, [act]: extras[act],
          extras, wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'createAdvBot': {
        const data = await marketsData();
        out = await extrasWrite(await B.createAdvBot(db, input, data.markets));
        break;
      }
      case 'stopAdvBot': {
        const data = await marketsData();
        out = await extrasWrite(await B.stopAdvBot(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'backtestBot': {
        const data = await marketsData();
        out = await extrasWrite(await B.backtestBot(db, input, data.markets));
        break;
      }
      case 'createFuturesGrid': {
        const data = await marketsData();
        out = await extrasWrite(await B.createFuturesGrid(db, input, data.markets));
        break;
      }
      case 'stopFuturesGrid': {
        const data = await marketsData();
        out = await extrasWrite(await B.stopFuturesGrid(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'subscribeDual': {
        const data = await marketsData();
        out = await extrasWrite(await B.subscribeDual(db, input, data.markets));
        break;
      }
      case 'settleDual': {
        const data = await marketsData();
        out = await extrasWrite(await B.settleDual(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'subscribeSharkFin': {
        const data = await marketsData();
        out = await extrasWrite(await B.subscribeSharkFin(db, input, data.markets));
        break;
      }
      case 'settleSharkFin': {
        const data = await marketsData();
        out = await extrasWrite(await B.settleSharkFin(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'addMiner':
        out = await extrasWrite(await B.addMiner(db, input));
        break;
      case 'claimMining': {
        const data = await marketsData();
        out = await extrasWrite(await B.claimMining(db, data.markets));
        break;
      }
      case 'requestOtcQuote': {
        const data = await marketsData();
        out = await extrasWrite(await B.requestOtcQuote(db, input, data.markets));
        break;
      }
      case 'acceptOtcQuote': {
        const data = await marketsData();
        out = await extrasWrite(await B.acceptOtcQuote(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'buyGiftCard':
        out = await extrasWrite(await B.buyGiftCard(db, input));
        break;
      case 'redeemGiftCard':
        out = await extrasWrite(await B.redeemGiftCard(db, input));
        break;
      case 'createRedPacket':
        out = await extrasWrite(await B.createRedPacket(db, input));
        break;
      case 'claimRedPacket':
        out = await extrasWrite(await B.claimRedPacket(db, input));
        break;
      case 'createSquarePost':
        out = await extrasWrite(await B.createSquarePost(db, input));
        break;
      case 'likeSquarePost':
        out = await extrasWrite(await B.likeSquarePost(db, input.id != null ? input.id : input.code));
        break;
      case 'followSquareUser':
        out = await extrasWrite(await B.followSquareUser(db, input));
        break;
      case 'markAnnouncementRead':
        out = await extrasWrite(await B.markAnnouncementRead(db, input));
        break;
      case 'claimAirdrop':
        out = await extrasWrite(await B.claimAirdrop(db, input.id != null ? input.id : input.code));
        break;
      case 'createSupportTicket':
        out = await extrasWrite(await B.createSupportTicket(db, input));
        break;
      case 'updateSupportTicket':
        out = await extrasWrite(await B.updateSupportTicket(db, input));
        break;
      case 'addAddress':
        out = await extrasWrite(await B.addAddress(db, input));
        break;
      case 'removeAddress':
        out = await extrasWrite(await B.removeAddress(db, input.id != null ? input.id : input.code));
        break;
      case 'riskCalc':
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, risk: B.calculateRisk(input) };
        break;
      case 'marketOverview': {
        const data = await marketsData();
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          marketOverview: B.marketOverview(data.markets), source: data.source };
        break;
      }
      case 'allocation': {
        const data = await marketsData();
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          allocation: await B.portfolioAllocation(db, data.markets) };
        break;
      }
      case 'planRebalance': { // calculator only: places no orders, so not admin-gated (like riskCalc)
        const data = await marketsData();
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER,
          rebalance: await B.planRebalance(db, data.markets, input) };
        break;
      }
      case 'addJournalEntry':
        out = await extrasWrite(await B.addJournalEntry(db, input));
        break;
      case 'updateJournalEntry':
        out = await extrasWrite(await B.updateJournalEntry(db, input));
        break;
      case 'createDcaPlan':
        out = await extrasWrite(await B.createDcaPlan(db, input));
        break;
      case 'updateDcaPlan':
        out = await extrasWrite(await B.updateDcaPlan(db, input));
        break;
      case 'runDcaPlan': {
        const data = await marketsData();
        out = await extrasWrite(await B.runDcaPlan(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'screener': {
        const data = await marketsData();
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, screener: B.marketScreener(data.markets, input), source: data.source };
        break;
      }
      case 'correlation': {
        const data = await marketsData();
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, correlation: B.correlationMatrix(data.markets, input), source: data.source };
        break;
      }
      case 'stressTest': { // calculator only: places no orders, not admin-gated
        const data = await marketsData();
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, stressTest: await B.portfolioStressTest(db, data.markets, input) };
        break;
      }
      case 'algoOrders':
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, algoOrders: await B.listAlgoOrders(db) };
        break;
      case 'createAlgoOrder':
        out = await extrasWrite(await B.createAlgoOrder(db, input));
        break;
      case 'runAlgoSlice': {
        const data = await marketsData();
        out = await extrasWrite(await B.runAlgoSlice(db, input.id != null ? input.id : input.code, data.markets));
        break;
      }
      case 'cancelAlgoOrder':
        out = await extrasWrite(await B.cancelAlgoOrder(db, input.id != null ? input.id : input.code));
        break;
      case 'indicators': { // calculator only, not admin-gated (like riskCalc)
        const data = await marketsData();
        const k = await B.getKlines(input.symbol || 'BTCUSDT', input.interval || '1h',
          Math.min(500, Math.max(60, parseInt(input.limit, 10) || 100)), data.markets);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, symbol: k.symbol,
          interval: k.interval, source: k.source, indicators: B.technicalIndicators(k.candles, input) };
        break;
      }
      case 'tradeCost': { // calculator only, places no order
        const data = await marketsData();
        const book = await B.getOrderbook(input.symbol || 'BTCUSDT', data.markets, 50);
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, estimate: B.estimateTradeCost(book, input) };
        break;
      }
      case 'exitPlan': // calculator only, places no orders
        out = { ok: true, demo: true, disclaimer: B.DISCLAIMER, exitPlan: B.planExitLevels(input) };
        break;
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
