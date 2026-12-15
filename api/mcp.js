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
  { name: 'get_fear_greed', description: 'Crypto Fear & Greed Index from alternative.me (live, cached 1h); null with note if unreachable, never fabricated', inputSchema: { type: 'object', properties: {} } },
  { name: 'get_options', description: 'DEMO options positions (call/put, strike, expiry, premium, payoff if settled now, unrealized PnL) and stats; expired options auto-settle at spot', inputSchema: { type: 'object', properties: {} } },
  { name: 'buy_option', description: '(admin) Buy a DEMO call/put option: symbol, optionType, strike (default spot), quantity of underlying, expiryDays or expiresAt; premium debited from demo USDT', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, optionType: { type: 'string', enum: ['call', 'put'] }, strike: { type: 'number' }, quantity: { type: 'number' }, expiryDays: { type: 'number' }, expiresAt: { type: 'string' } }, required: ['symbol', 'optionType', 'quantity'] } },
  { name: 'settle_option', description: '(admin) Settle/exercise an open DEMO option by id or code at current spot; payoff credited to demo USDT', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_margin', description: 'DEMO margin positions (long/short, leverage, collateral, borrowed asset/amount, interest accrued, equity, margin level) and stats', inputSchema: { type: 'object', properties: {} } },
  { name: 'open_margin_position', description: '(admin) Open a DEMO margin position: symbol, side long/short, collateral USDT locked, leverage 1-10; borrowed funds fictional, interest 0.05%/day', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, side: { type: 'string', enum: ['long', 'short'] }, collateral: { type: 'number' }, leverage: { type: 'number' } }, required: ['symbol', 'side', 'collateral'] } },
  { name: 'close_margin_position', description: '(admin) Close an open DEMO margin position by id or code; borrowed funds + interest repaid (simulated), equity returned', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_loans', description: 'DEMO crypto loans (borrow/collateral assets, outstanding, accrued interest, LTV, health factor), loan products (APR, max/liquidation LTV) and stats', inputSchema: { type: 'object', properties: {} } },
  { name: 'borrow_loan', description: '(admin) Borrow demo funds against locked collateral: borrowAsset, borrowAmount, collateralAsset, collateralAmount; LTV must be within product maximum', inputSchema: { type: 'object', properties: { borrowAsset: { type: 'string' }, borrowAmount: { type: 'number' }, collateralAsset: { type: 'string' }, collateralAmount: { type: 'number' } }, required: ['borrowAmount', 'collateralAmount'] } },
  { name: 'repay_loan', description: '(admin) Repay a DEMO loan by id or code, optional amount (default full principal + interest); full repayment unlocks collateral', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' }, amount: { type: 'number' } } } },
  { name: 'get_pay', description: 'DEMO Binance Pay/Card: fictional card (last4, status, daily/monthly limits, spent today/month), pay/card transactions and demo merchants', inputSchema: { type: 'object', properties: {} } },
  { name: 'pay_merchant', description: '(admin) Pay a demo merchant from demo wallet: merchant, amount, asset (default USDT), method pay or card (card checks frozen status and limits)', inputSchema: { type: 'object', properties: { merchant: { type: 'string' }, amount: { type: 'number' }, asset: { type: 'string' }, method: { type: 'string', enum: ['pay', 'card'] } }, required: ['amount'] } },
  { name: 'update_card', description: '(admin) Freeze/unfreeze the DEMO card and/or set dailyLimit/monthlyLimit (USDT)', inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['freeze', 'unfreeze'] }, status: { type: 'string', enum: ['active', 'frozen'] }, frozen: { type: 'boolean' }, dailyLimit: { type: 'number' }, monthlyLimit: { type: 'number' } } } },
  { name: 'get_web3', description: 'DEMO Web3 wallet: per-network fictional addresses/balances (USD valued), simulated send/receive transactions and demo dApps list', inputSchema: { type: 'object', properties: {} } },
  { name: 'web3_send', description: '(admin) Simulated DEMO Web3 send: network or asset, amount, toAddress (fictional); debits the demo Web3 balance only', inputSchema: { type: 'object', properties: { network: { type: 'string' }, asset: { type: 'string' }, amount: { type: 'number' }, toAddress: { type: 'string' } }, required: ['amount', 'toAddress'] } },
  { name: 'web3_receive', description: '(admin) Simulated DEMO Web3 receive/faucet: network or asset, amount, optional fromAddress; credits the demo Web3 balance only', inputSchema: { type: 'object', properties: { network: { type: 'string' }, asset: { type: 'string' }, amount: { type: 'number' }, fromAddress: { type: 'string' } }, required: ['amount'] } },
  { name: 'get_academy', description: 'DEMO Academy Learn & Earn lessons with quiz questions (answers not exposed), completion/reward state, progress and stats', inputSchema: { type: 'object', properties: {} } },
  { name: 'complete_quiz', description: '(admin) Submit Academy quiz answers (option index per question) for lessonId/lessonCode; passing (>=2/3) credits the demo reward once per lesson', inputSchema: { type: 'object', properties: { lessonId: { type: 'number' }, lessonCode: { type: 'string' }, answers: { type: 'array', items: { type: 'number' } } }, required: ['answers'] } },
  { name: 'get_vip', description: 'DEMO VIP tier computed from demo trading volume: current/next tier, tier table with fee rates, volume breakdown and progress to next tier', inputSchema: { type: 'object', properties: {} } },
  { name: 'get_api_keys', description: 'DEMO API keys list (masked secrets only, permissions, status) and stats; fictional keys cannot access any real account', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_api_key', description: '(admin) Create a DEMO API key: name, permissions subset of read/trade/withdraw; secret shown once in this response, masked thereafter', inputSchema: { type: 'object', properties: { name: { type: 'string' }, permissions: { type: 'array', items: { type: 'string' } } } } },
  { name: 'revoke_api_key', description: '(admin) Revoke a DEMO API key by id or code', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_sub_accounts', description: 'DEMO sub-accounts with per-asset balances and USD totals, plus stats', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_sub_account', description: '(admin) Create a DEMO sub-account: name, optional fictional email; starts with zero balance', inputSchema: { type: 'object', properties: { name: { type: 'string' }, email: { type: 'string' } }, required: ['name'] } },
  { name: 'transfer_sub_account', description: '(admin) Transfer demo funds main wallet <-> sub-account: subAccountId or subAccountCode, direction main_to_sub/sub_to_main, asset, amount', inputSchema: { type: 'object', properties: { subAccountId: { type: 'number' }, subAccountCode: { type: 'string' }, direction: { type: 'string', enum: ['main_to_sub', 'sub_to_main'] }, asset: { type: 'string' }, amount: { type: 'number' } }, required: ['amount'] } },
  { name: 'get_tax_report', description: 'DEMO tax report: realized PnL summary (FIFO spot sells + closed futures/margin/options + demo income), by-asset totals, event rows and CSV string; optional year filter. Not tax advice.', inputSchema: { type: 'object', properties: { year: { type: 'number' } } } },
  { name: 'get_adv_bots', description: 'DEMO advanced spot grid/DCA bots (range, grids, DCA amount/interval, investment, simulated profit) and stats', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_adv_bot', description: '(admin) Create a DEMO advanced spot grid or DCA bot: type grid/dca, symbol, lowerPrice/upperPrice, grids, investment USDT locked (or dcaAmount + dcaInterval/periods). No real orders.', inputSchema: { type: 'object', properties: { type: { type: 'string', enum: ['grid', 'dca'] }, symbol: { type: 'string' }, lowerPrice: { type: 'number' }, upperPrice: { type: 'number' }, grids: { type: 'number' }, investment: { type: 'number' }, dcaAmount: { type: 'number' }, dcaInterval: { type: 'string' }, periods: { type: 'number' } } } },
  { name: 'stop_adv_bot', description: '(admin) Stop a running DEMO advanced bot by id or code; investment + simulated profit returned to demo wallet', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'backtest_bot', description: '(admin) DEMO grid/DCA backtest on real public mirror klines if reachable, else labelled synthetic candles; returns returnPct, trades, maxDrawdown, equityCurve, source and synthetic flag', inputSchema: { type: 'object', properties: { type: { type: 'string', enum: ['grid', 'dca'] }, symbol: { type: 'string' }, lowerPrice: { type: 'number' }, upperPrice: { type: 'number' }, grids: { type: 'number' }, investment: { type: 'number' }, dcaAmount: { type: 'number' }, interval: { type: 'string' }, limit: { type: 'number' }, synthetic: { type: 'boolean' } } } },
  { name: 'get_futures_grid', description: 'DEMO futures grid bots (long/short/neutral, leverage, range, grids, investment, unrealized PnL) and stats', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_futures_grid', description: '(admin) Create a DEMO futures grid bot: symbol, direction long/short/neutral, leverage 1-50, lowerPrice/upperPrice, grids, investment USDT locked. No real trading.', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, direction: { type: 'string', enum: ['long', 'short', 'neutral'] }, leverage: { type: 'number' }, lowerPrice: { type: 'number' }, upperPrice: { type: 'number' }, grids: { type: 'number' }, investment: { type: 'number' } }, required: ['investment'] } },
  { name: 'stop_futures_grid', description: '(admin) Stop a running DEMO futures grid bot by id or code; investment + simulated PnL returned to demo wallet', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_dual', description: 'DEMO dual investment products (asset, direction buy_low/sell_high, target price, APR, settlement date) and subscriptions', inputSchema: { type: 'object', properties: {} } },
  { name: 'subscribe_dual', description: '(admin) Subscribe to a DEMO dual investment product (productId/productCode or asset, amount); subscribe asset locked in demo wallet', inputSchema: { type: 'object', properties: { productId: { type: 'number' }, productCode: { type: 'string' }, asset: { type: 'string' }, direction: { type: 'string', enum: ['buy_low', 'sell_high'] }, amount: { type: 'number' } }, required: ['amount'] } },
  { name: 'settle_dual', description: '(admin) Settle a DEMO dual subscription by id or code at current spot (simulated early settlement): pays yield or converts at target price', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_shark_fin', description: 'DEMO shark fin structured products (asset, price range, base/enhanced APR tiers, settlement date) and subscriptions', inputSchema: { type: 'object', properties: {} } },
  { name: 'subscribe_shark_fin', description: '(admin) Subscribe USDT to a DEMO shark fin product (productId/productCode or asset, amount); USDT locked in demo wallet', inputSchema: { type: 'object', properties: { productId: { type: 'number' }, productCode: { type: 'string' }, asset: { type: 'string' }, amount: { type: 'number' } }, required: ['amount'] } },
  { name: 'settle_shark_fin', description: '(admin) Settle a DEMO shark fin subscription by id or code: enhanced APR if price in range, else base APR (simulated early settlement)', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_mining', description: 'DEMO mining pool dashboard: fictional workers/hashrate, pool stats, simulated BTC earnings accrual and claims', inputSchema: { type: 'object', properties: {} } },
  { name: 'add_miner', description: '(admin) Add a DEMO mining worker (name, hashrate TH/s, algorithm); fictional hardware, simulated earnings accrue', inputSchema: { type: 'object', properties: { name: { type: 'string' }, hashrate: { type: 'number' }, algorithm: { type: 'string' } } } },
  { name: 'claim_mining', description: '(admin) Claim accrued DEMO mining earnings (BTC) to the demo wallet', inputSchema: { type: 'object', properties: {} } },
  { name: 'get_otc', description: 'DEMO OTC desk quotes (pair, side, amount, spot/quote price, spread, status) and supported pairs', inputSchema: { type: 'object', properties: {} } },
  { name: 'request_otc_quote', description: '(admin) Request a DEMO OTC quote: pair/symbol, side buy/sell, amount of base asset (or amountUsdt); quote uses live mirror spot plus simulated spread, valid 5 minutes', inputSchema: { type: 'object', properties: { pair: { type: 'string' }, symbol: { type: 'string' }, side: { type: 'string', enum: ['buy', 'sell'] }, amount: { type: 'number' }, amountUsdt: { type: 'number' }, spreadBps: { type: 'number' } } } },
  { name: 'accept_otc_quote', description: '(admin) Accept/settle a DEMO OTC quote by id or code vs the demo wallet', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_gift_cards', description: 'DEMO gift cards (code, amount USDT, design, status) and stats', inputSchema: { type: 'object', properties: {} } },
  { name: 'buy_gift_card', description: '(admin) Buy a DEMO gift card: amount USDT locked, generates a redeemable gift code; optional design/message/recipient', inputSchema: { type: 'object', properties: { amount: { type: 'number' }, design: { type: 'string' }, message: { type: 'string' }, recipient: { type: 'string' } }, required: ['amount'] } },
  { name: 'redeem_gift_card', description: '(admin) Redeem a DEMO gift card code; credits the demo wallet', inputSchema: { type: 'object', properties: { giftCode: { type: 'string' }, code: { type: 'string' }, id: { type: 'number' } } } },
  { name: 'get_red_packets', description: 'DEMO red packets / crypto angpao (total, count, claimed/remaining, claims) and stats', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_red_packet', description: '(admin) Create a DEMO red packet: totalAmount USDT locked, count of shares, optional message', inputSchema: { type: 'object', properties: { totalAmount: { type: 'number' }, count: { type: 'number' }, message: { type: 'string' } }, required: ['totalAmount'] } },
  { name: 'claim_red_packet', description: '(admin) Claim a random share of a DEMO red packet by id or code; claimant defaults to you (credited), a named demo claimant is paid out of the lock', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' }, claimant: { type: 'string' } } } },
  { name: 'get_square', description: 'DEMO Square feed: fictional posts (author, content, likes, liked), following list and stats. Not financial advice.', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_square_post', description: '(admin) Create a DEMO Square post: content, optional symbol/tag', inputSchema: { type: 'object', properties: { content: { type: 'string' }, symbol: { type: 'string' }, tag: { type: 'string' } }, required: ['content'] } },
  { name: 'like_square_post', description: '(admin) Like/unlike (toggle) a DEMO Square post by id or code', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'follow_square_user', description: '(admin) Follow a DEMO Square author (author); unfollow/toggle supported; returns following list', inputSchema: { type: 'object', properties: { author: { type: 'string' }, unfollow: { type: 'boolean' }, toggle: { type: 'boolean' } }, required: ['author'] } },
  { name: 'get_announcements', description: 'DEMO announcements center: seeded notices by category, read state and unread count', inputSchema: { type: 'object', properties: {} } },
  { name: 'mark_announcement_read', description: '(admin) Mark a DEMO announcement read by id or code, or all=true for all; returns unread count', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' }, all: { type: 'boolean' } } } },
  { name: 'get_airdrops', description: 'DEMO airdrop campaigns (asset, reward, task, expiry, claimable/claimed state) and stats; fictional rewards', inputSchema: { type: 'object', properties: {} } },
  { name: 'claim_airdrop', description: '(admin) Claim a DEMO airdrop by id or code once; fictional reward credited to the demo wallet', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_support_tickets', description: 'DEMO support center tickets (category, subject, status, reply) and stats; fictional, no real support team', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_support_ticket', description: '(admin) Create a DEMO support ticket: category account/trading/wallet/security/other, subject, message', inputSchema: { type: 'object', properties: { category: { type: 'string' }, subject: { type: 'string' }, message: { type: 'string' } }, required: ['subject', 'message'] } },
  { name: 'update_support_ticket', description: '(admin) Reply to and/or set status (open/answered/closed) of a DEMO support ticket by id or code', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' }, reply: { type: 'string' }, status: { type: 'string', enum: ['open', 'answered', 'closed'] } } } },
  { name: 'get_address_book', description: 'DEMO address book / withdrawal whitelist (label, asset, network, fictional address)', inputSchema: { type: 'object', properties: {} } },
  { name: 'add_address', description: '(admin) Whitelist a DEMO address: label, asset, network, address (fictional; never send real crypto)', inputSchema: { type: 'object', properties: { label: { type: 'string' }, asset: { type: 'string' }, network: { type: 'string' }, address: { type: 'string' } }, required: ['label', 'address'] } },
  { name: 'remove_address', description: '(admin) Remove a DEMO whitelisted address by id or code', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'calculate_risk', description: 'DEMO position-size/risk calculator: entryPrice, stopPrice, optional targetPrice, accountSize, riskPct, leverage, side long/short; returns quantity, notional, margin, liquidation price, R:R, fee estimate. Educational only.', inputSchema: { type: 'object', properties: { entryPrice: { type: 'number' }, stopPrice: { type: 'number' }, targetPrice: { type: 'number' }, accountSize: { type: 'number' }, riskPct: { type: 'number' }, leverage: { type: 'number' }, feePct: { type: 'number' }, side: { type: 'string', enum: ['long', 'short'] } }, required: ['entryPrice', 'stopPrice'] } },
  { name: 'get_market_overview', description: 'Market overview/heatmap from the same public/seed prices as Markets: gainers/losers breadth, average 24h change, total volume, top movers, per-pair volume share (not market-cap dominance). Trading is DEMO.', inputSchema: { type: 'object', properties: {} } },
  { name: 'get_portfolio_allocation', description: 'DEMO portfolio allocation: per-asset weight %, stablecoin %, largest holding, concentration (HHI) from fictional wallet at public/seed prices', inputSchema: { type: 'object', properties: {} } },
  { name: 'plan_rebalance', description: 'DEMO rebalance PLAN only (no orders placed): targets object asset->percent summing to 100 (default BTC50/ETH30/USDT20); returns buy/sell/hold moves in USDT and quantity', inputSchema: { type: 'object', properties: { targets: { type: 'object' } } } },
  { name: 'get_trade_journal', description: 'DEMO trade journal entries (setup/thesis/emotion/rating/PnL/lesson) with win-rate and total PnL stats', inputSchema: { type: 'object', properties: {} } },
  { name: 'add_journal_entry', description: '(admin) Add a DEMO trade-journal entry: symbol, side long/short, setup, thesis, emotion, rating 1-5, pnlUsdt, status open/closed, lesson', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, side: { type: 'string', enum: ['long', 'short'] }, setup: { type: 'string' }, thesis: { type: 'string' }, emotion: { type: 'string' }, rating: { type: 'number' }, pnlUsdt: { type: 'number' }, status: { type: 'string', enum: ['open', 'closed'] }, lesson: { type: 'string' } } } },
  { name: 'update_journal_entry', description: '(admin) Update a DEMO trade-journal entry by id or code (e.g. close it with pnlUsdt and lesson)', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' }, symbol: { type: 'string' }, side: { type: 'string' }, setup: { type: 'string' }, thesis: { type: 'string' }, emotion: { type: 'string' }, rating: { type: 'number' }, pnlUsdt: { type: 'number' }, status: { type: 'string' }, lesson: { type: 'string' } } } },
  { name: 'get_dca_plans', description: 'DEMO recurring-buy (DCA) plans: amount, frequency, next run/due, runs, invested, acquired, avg price, current value/PnL', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_dca_plan', description: '(admin) Create a DEMO recurring-buy plan: asset (non-USDT), amountUsdt per run, frequency daily/weekly/monthly; due immediately', inputSchema: { type: 'object', properties: { asset: { type: 'string' }, amountUsdt: { type: 'number' }, frequency: { type: 'string', enum: ['daily', 'weekly', 'monthly'] } }, required: ['asset', 'amountUsdt'] } },
  { name: 'update_dca_plan', description: '(admin) Pause/resume or change amount/frequency of a DEMO DCA plan by id or code', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' }, status: { type: 'string', enum: ['active', 'paused'] }, amountUsdt: { type: 'number' }, frequency: { type: 'string' } } } },
  { name: 'run_dca_plan', description: '(admin) Run one DEMO DCA buy now: spends fictional USDT at current public/seed price, credits asset, advances next run', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_market_screener', description: 'DEMO market screener: rank listed pairs by momentum/volatility/volume/7d change, optional minChange24h/minVolume24h filters (public/seed prices, educational)', inputSchema: { type: 'object', properties: { sort: { type: 'string', enum: ['momentum', 'volatility', 'volume', 'change7d'] }, minChange24h: { type: 'number' }, minVolume24h: { type: 'number' }, limit: { type: 'number' } } } },
  { name: 'get_correlation_matrix', description: 'DEMO correlation matrix of sparkline returns for up to 8 assets (default BTC,ETH,BNB,SOL,XRP); small public/seed sample, indicative only', inputSchema: { type: 'object', properties: { assets: { type: 'array', items: { type: 'string' } } } } },
  { name: 'stress_test_portfolio', description: 'DEMO portfolio stress test: -10/-30/-50/+25% scenarios on non-stable holdings plus optional custom shocks object e.g. {"BTC":-30}; places no orders', inputSchema: { type: 'object', properties: { shocks: { type: 'object' } } } },
  { name: 'get_algo_orders', description: 'List DEMO TWAP algo orders (slices, executed, avg price, due state)', inputSchema: { type: 'object', properties: {} } },
  { name: 'create_algo_order', description: '(admin) Create a DEMO TWAP algo order: asset/symbol, side buy/sell, totalUsdt split into 2-50 slices every intervalMins; funds checked per slice, not locked', inputSchema: { type: 'object', properties: { asset: { type: 'string' }, symbol: { type: 'string' }, side: { type: 'string', enum: ['buy', 'sell'] }, totalUsdt: { type: 'number' }, slices: { type: 'number' }, intervalMins: { type: 'number' } }, required: ['totalUsdt'] } },
  { name: 'run_algo_slice', description: '(admin) Run one slice of a DEMO TWAP algo order now at current public/seed price against fictional balances', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'cancel_algo_order', description: '(admin) Cancel an active DEMO TWAP algo order by id or code; executed slices remain', inputSchema: { type: 'object', properties: { id: { type: 'number' }, code: { type: 'string' } } } },
  { name: 'get_technical_indicators', description: 'DEMO technical indicators (RSI14, SMA20/50, EMA12/26, MACD, trend) from public/seed candles for symbol + interval; not financial advice', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, interval: { type: 'string' }, limit: { type: 'number' } } } },
  { name: 'estimate_trade_cost', description: 'DEMO trade-cost estimate: walk the order book for amountUsdt (side buy/sell, feePct default 0.1) returning avg price, slippage, fee and unfilled remainder; places no order', inputSchema: { type: 'object', properties: { symbol: { type: 'string' }, side: { type: 'string', enum: ['buy', 'sell'] }, amountUsdt: { type: 'number' }, feePct: { type: 'number' } }, required: ['amountUsdt'] } },
  { name: 'plan_exit_levels', description: 'DEMO exit-ladder calculator: entryPrice, quantity, side long/short, stopPct and targetPcts give stop price, max loss and per-level take-profit price/quantity/PnL; places no orders', inputSchema: { type: 'object', properties: { entryPrice: { type: 'number' }, quantity: { type: 'number' }, side: { type: 'string', enum: ['long', 'short'] }, stopPct: { type: 'number' }, targetPcts: { type: 'array', items: { type: 'number' } } }, required: ['entryPrice', 'quantity'] } }
];
const ADMIN_TOOLS = new Set(['create_order', 'cancel_order', 'deposit_demo', 'withdraw_demo', 'update_site_content',
  'open_futures_position', 'close_futures_position', 'stake_earn', 'unstake_earn', 'place_p2p_order',
  'convert', 'buy_nft', 'subscribe_launchpad', 'follow_trader', 'create_bot', 'stop_bot',
  'buy_option', 'settle_option', 'open_margin_position', 'close_margin_position',
  'borrow_loan', 'repay_loan', 'pay_merchant', 'update_card', 'web3_send', 'web3_receive',
  'complete_quiz', 'create_api_key', 'revoke_api_key', 'create_sub_account', 'transfer_sub_account',
  'create_adv_bot', 'stop_adv_bot', 'backtest_bot', 'create_futures_grid', 'stop_futures_grid',
  'subscribe_dual', 'settle_dual', 'subscribe_shark_fin', 'settle_shark_fin', 'add_miner',
  'claim_mining', 'request_otc_quote', 'accept_otc_quote', 'buy_gift_card', 'redeem_gift_card',
  'create_red_packet', 'claim_red_packet', 'create_square_post', 'like_square_post',
  'follow_square_user', 'mark_announcement_read', 'claim_airdrop', 'create_support_ticket',
  'update_support_ticket', 'add_address', 'remove_address', 'add_journal_entry',
  'update_journal_entry', 'create_dca_plan', 'update_dca_plan', 'run_dca_plan',
  'create_algo_order', 'run_algo_slice', 'cancel_algo_order']);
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
    const withExtras = async result => {
      const data = await B.getMarkets();
      return { ...result, extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
    };
    const idOrCode = () => {
      if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
      return args.id != null ? args.id : args.code;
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
      case 'get_options': {
        const data = await B.getMarkets();
        const r = await B.listOptions(db, data.markets);
        result = { demo: true, disclaimer: B.DISCLAIMER, options: { positions: r.positions, stats: r.stats }, positions: r.positions, stats: r.stats, note: r.note };
        break;
      }
      case 'buy_option': {
        reqArg('symbol'); reqArg('optionType'); reqArg('quantity');
        const data = await B.getMarkets();
        result = { ...await B.buyOption(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'settle_option': {
        if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.settleOption(db, args.id != null ? args.id : args.code, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_margin': {
        const data = await B.getMarkets();
        const r = await B.listMargin(db, data.markets);
        result = { demo: true, disclaimer: B.DISCLAIMER, margin: { positions: r.positions, stats: r.stats, interestRateDaily: r.interestRateDaily }, positions: r.positions, stats: r.stats, note: r.note };
        break;
      }
      case 'open_margin_position': {
        reqArg('symbol'); reqArg('side'); reqArg('collateral');
        const data = await B.getMarkets();
        result = { ...await B.openMargin(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'close_margin_position': {
        if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.closeMargin(db, args.id != null ? args.id : args.code, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_loans': {
        const data = await B.getMarkets();
        const r = await B.listLoans(db, data.markets);
        result = { demo: true, disclaimer: B.DISCLAIMER, loans: { loans: r.loans, products: r.products, stats: r.stats }, loanList: r.loans, products: r.products, stats: r.stats, note: r.note };
        break;
      }
      case 'borrow_loan': {
        reqArg('borrowAmount'); reqArg('collateralAmount');
        const data = await B.getMarkets();
        result = { ...await B.borrowLoan(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'repay_loan': {
        if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.repayLoan(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_pay': {
        const r = await B.listPay(db);
        result = { demo: true, disclaimer: B.DISCLAIMER, pay: { card: r.card, transactions: r.transactions, merchants: r.merchants, stats: r.stats }, card: r.card, transactions: r.transactions, merchants: r.merchants, stats: r.stats, note: r.note };
        break;
      }
      case 'pay_merchant': {
        reqArg('amount');
        const data = await B.getMarkets();
        result = { ...await B.payMerchant(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'update_card': {
        const data = await B.getMarkets();
        result = { ...await B.updateCard(db, args),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_web3': {
        const data = await B.getMarkets();
        const r = await B.listWeb3(db, data.markets);
        result = { demo: true, disclaimer: B.DISCLAIMER, web3: { wallets: r.wallets, transactions: r.transactions, dapps: r.dapps, totalBalanceUsd: r.totalBalanceUsd }, wallets: r.wallets, transactions: r.transactions, dapps: r.dapps, totalBalanceUsd: r.totalBalanceUsd, note: r.note };
        break;
      }
      case 'web3_send': {
        reqArg('amount'); reqArg('toAddress');
        const data = await B.getMarkets();
        result = { ...await B.web3Send(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'web3_receive': {
        reqArg('amount');
        const data = await B.getMarkets();
        result = { ...await B.web3Receive(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_academy': {
        const r = await B.listAcademy(db);
        result = { demo: true, disclaimer: B.DISCLAIMER, academy: { lessons: r.lessons, progress: r.progress, stats: r.stats }, lessons: r.lessons, progress: r.progress, stats: r.stats, note: r.note };
        break;
      }
      case 'complete_quiz': {
        reqArg('answers');
        if (args.lessonId == null && !args.lessonCode) throw Object.assign(new Error('lessonId or lessonCode required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.completeQuiz(db, args),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_vip': {
        const r = await B.getVip(db);
        result = { demo: true, disclaimer: B.DISCLAIMER, vip: r, currentTier: r.currentTier, nextTier: r.nextTier,
          tiers: r.tiers, totalVolumeUsd: r.totalVolumeUsd, volumeBreakdown: r.volumeBreakdown,
          progressPercent: r.progressPercent, volumeToNextTierUsd: r.volumeToNextTierUsd, note: r.note };
        break;
      }
      case 'get_api_keys': {
        const r = await B.listApiKeys(db);
        result = { demo: true, disclaimer: B.DISCLAIMER, apiKeys: { keys: r.keys, stats: r.stats }, keys: r.keys, stats: r.stats, note: r.note };
        break;
      }
      case 'create_api_key': {
        const data = await B.getMarkets();
        result = { ...await B.createApiKey(db, args),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'revoke_api_key': {
        if (args.id == null && !args.code) throw Object.assign(new Error('id or code required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.revokeApiKey(db, args.id != null ? args.id : args.code),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_sub_accounts': {
        const data = await B.getMarkets();
        const r = await B.listSubAccounts(db, data.markets);
        result = { demo: true, disclaimer: B.DISCLAIMER, subAccounts: { accounts: r.accounts, stats: r.stats }, accounts: r.accounts, stats: r.stats, note: r.note };
        break;
      }
      case 'create_sub_account': {
        reqArg('name');
        const data = await B.getMarkets();
        result = { ...await B.createSubAccount(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'transfer_sub_account': {
        reqArg('amount');
        if (args.subAccountId == null && !args.subAccountCode) throw Object.assign(new Error('subAccountId or subAccountCode required'), { rpc: -32602 });
        const data = await B.getMarkets();
        result = { ...await B.transferSubAccount(db, args, data.markets),
          extras: await B.getExtras(db, data.markets), wallet: await B.getWallet(db, data.markets) };
        break;
      }
      case 'get_tax_report': {
        const data = await B.getMarkets();
        const r = await B.getTaxReport(db, data.markets, args);
        const tax = { summary: r.summary, byAsset: r.byAsset, rows: r.rows, csv: r.csv };
        result = { demo: true, disclaimer: B.DISCLAIMER, tax, report: tax,
          summary: r.summary, byAsset: r.byAsset, rows: r.rows, csv: r.csv, note: r.note };
        break;
      }
      case 'get_adv_bots': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, advBots: await B.listAdvBots(db, data.markets) };
        break;
      }
      case 'create_adv_bot': {
        const data = await B.getMarkets();
        result = await withExtras(await B.createAdvBot(db, args, data.markets));
        break;
      }
      case 'stop_adv_bot': {
        const data = await B.getMarkets();
        result = await withExtras(await B.stopAdvBot(db, idOrCode(), data.markets));
        break;
      }
      case 'backtest_bot': {
        const data = await B.getMarkets();
        result = await withExtras(await B.backtestBot(db, args, data.markets));
        break;
      }
      case 'get_futures_grid': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, futuresGrid: await B.listFuturesGrid(db, data.markets) };
        break;
      }
      case 'create_futures_grid': {
        reqArg('investment');
        const data = await B.getMarkets();
        result = await withExtras(await B.createFuturesGrid(db, args, data.markets));
        break;
      }
      case 'stop_futures_grid': {
        const data = await B.getMarkets();
        result = await withExtras(await B.stopFuturesGrid(db, idOrCode(), data.markets));
        break;
      }
      case 'get_dual':
        result = { demo: true, disclaimer: B.DISCLAIMER, dual: await B.listDual(db) };
        break;
      case 'subscribe_dual': {
        reqArg('amount');
        const data = await B.getMarkets();
        result = await withExtras(await B.subscribeDual(db, args, data.markets));
        break;
      }
      case 'settle_dual': {
        const data = await B.getMarkets();
        result = await withExtras(await B.settleDual(db, idOrCode(), data.markets));
        break;
      }
      case 'get_shark_fin': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, sharkFin: await B.listSharkFin(db, data.markets) };
        break;
      }
      case 'subscribe_shark_fin': {
        reqArg('amount');
        const data = await B.getMarkets();
        result = await withExtras(await B.subscribeSharkFin(db, args, data.markets));
        break;
      }
      case 'settle_shark_fin': {
        const data = await B.getMarkets();
        result = await withExtras(await B.settleSharkFin(db, idOrCode(), data.markets));
        break;
      }
      case 'get_mining': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, mining: await B.listMining(db, data.markets) };
        break;
      }
      case 'add_miner':
        result = await withExtras(await B.addMiner(db, args));
        break;
      case 'claim_mining': {
        const data = await B.getMarkets();
        result = await withExtras(await B.claimMining(db, data.markets));
        break;
      }
      case 'get_otc':
        result = { demo: true, disclaimer: B.DISCLAIMER, otc: await B.listOtc(db) };
        break;
      case 'request_otc_quote': {
        const data = await B.getMarkets();
        result = await withExtras(await B.requestOtcQuote(db, args, data.markets));
        break;
      }
      case 'accept_otc_quote': {
        const data = await B.getMarkets();
        result = await withExtras(await B.acceptOtcQuote(db, idOrCode(), data.markets));
        break;
      }
      case 'get_gift_cards':
        result = { demo: true, disclaimer: B.DISCLAIMER, giftCards: await B.listGiftCards(db) };
        break;
      case 'buy_gift_card':
        reqArg('amount');
        result = await withExtras(await B.buyGiftCard(db, args));
        break;
      case 'redeem_gift_card':
        result = await withExtras(await B.redeemGiftCard(db, args));
        break;
      case 'get_red_packets':
        result = { demo: true, disclaimer: B.DISCLAIMER, redPackets: await B.listRedPackets(db) };
        break;
      case 'create_red_packet':
        reqArg('totalAmount');
        result = await withExtras(await B.createRedPacket(db, args));
        break;
      case 'claim_red_packet':
        result = await withExtras(await B.claimRedPacket(db, args));
        break;
      case 'get_square':
        result = { demo: true, disclaimer: B.DISCLAIMER, square: await B.listSquare(db) };
        break;
      case 'create_square_post':
        reqArg('content');
        result = await withExtras(await B.createSquarePost(db, args));
        break;
      case 'like_square_post':
        result = await withExtras(await B.likeSquarePost(db, idOrCode()));
        break;
      case 'follow_square_user':
        reqArg('author');
        result = await withExtras(await B.followSquareUser(db, args));
        break;
      case 'get_announcements':
        result = { demo: true, disclaimer: B.DISCLAIMER, announcements: await B.listAnnouncements(db) };
        break;
      case 'mark_announcement_read':
        result = await withExtras(await B.markAnnouncementRead(db, args));
        break;
      case 'get_airdrops':
        result = { demo: true, disclaimer: B.DISCLAIMER, airdrops: await B.listAirdrops(db) };
        break;
      case 'claim_airdrop':
        result = await withExtras(await B.claimAirdrop(db, idOrCode()));
        break;
      case 'get_support_tickets':
        result = { demo: true, disclaimer: B.DISCLAIMER, support: await B.listSupportTickets(db) };
        break;
      case 'create_support_ticket':
        reqArg('subject'); reqArg('message');
        result = await withExtras(await B.createSupportTicket(db, args));
        break;
      case 'update_support_ticket':
        result = await withExtras(await B.updateSupportTicket(db, args));
        break;
      case 'get_address_book':
        result = { demo: true, disclaimer: B.DISCLAIMER, addressBook: await B.listAddressBook(db) };
        break;
      case 'add_address':
        reqArg('label'); reqArg('address');
        result = await withExtras(await B.addAddress(db, args));
        break;
      case 'remove_address':
        result = await withExtras(await B.removeAddress(db, idOrCode()));
        break;
      case 'calculate_risk':
        reqArg('entryPrice'); reqArg('stopPrice');
        result = { demo: true, disclaimer: B.DISCLAIMER, risk: B.calculateRisk(args) };
        break;
      case 'get_market_overview': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, marketOverview: B.marketOverview(data.markets), source: data.source };
        break;
      }
      case 'get_portfolio_allocation': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, allocation: await B.portfolioAllocation(db, data.markets) };
        break;
      }
      case 'plan_rebalance': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, rebalance: await B.planRebalance(db, data.markets, args) };
        break;
      }
      case 'get_trade_journal':
        result = { demo: true, disclaimer: B.DISCLAIMER, journal: await B.listTradeJournal(db) };
        break;
      case 'add_journal_entry':
        result = await withExtras(await B.addJournalEntry(db, args));
        break;
      case 'update_journal_entry':
        result = await withExtras(await B.updateJournalEntry(db, args));
        break;
      case 'get_dca_plans': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, dcaPlans: await B.listDcaPlans(db, data.markets) };
        break;
      }
      case 'create_dca_plan': {
        reqArg('asset'); reqArg('amountUsdt');
        result = await withExtras(await B.createDcaPlan(db, args));
        break;
      }
      case 'update_dca_plan':
        result = await withExtras(await B.updateDcaPlan(db, args));
        break;
      case 'run_dca_plan': {
        const data = await B.getMarkets();
        result = await withExtras(await B.runDcaPlan(db, idOrCode(), data.markets));
        break;
      }
      case 'get_market_screener': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, screener: B.marketScreener(data.markets, args), source: data.source };
        break;
      }
      case 'get_correlation_matrix': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, correlation: B.correlationMatrix(data.markets, args), source: data.source };
        break;
      }
      case 'stress_test_portfolio': {
        const data = await B.getMarkets();
        result = { demo: true, disclaimer: B.DISCLAIMER, stressTest: await B.portfolioStressTest(db, data.markets, args) };
        break;
      }
      case 'get_algo_orders':
        result = { demo: true, disclaimer: B.DISCLAIMER, algoOrders: await B.listAlgoOrders(db) };
        break;
      case 'create_algo_order':
        reqArg('totalUsdt');
        result = await withExtras(await B.createAlgoOrder(db, args));
        break;
      case 'run_algo_slice': {
        const data = await B.getMarkets();
        result = await withExtras(await B.runAlgoSlice(db, idOrCode(), data.markets));
        break;
      }
      case 'cancel_algo_order':
        result = await withExtras(await B.cancelAlgoOrder(db, idOrCode()));
        break;
      case 'get_technical_indicators': {
        const data = await B.getMarkets();
        const k = await B.getKlines(args.symbol || 'BTCUSDT', args.interval || '1h',
          Math.min(500, Math.max(60, parseInt(args.limit, 10) || 100)), data.markets);
        result = { demo: true, disclaimer: B.DISCLAIMER, symbol: k.symbol, interval: k.interval,
          source: k.source, indicators: B.technicalIndicators(k.candles, args) };
        break;
      }
      case 'estimate_trade_cost': {
        reqArg('amountUsdt');
        const data = await B.getMarkets();
        const book = await B.getOrderbook(args.symbol || 'BTCUSDT', data.markets, 50);
        result = { demo: true, disclaimer: B.DISCLAIMER, estimate: B.estimateTradeCost(book, args) };
        break;
      }
      case 'plan_exit_levels':
        reqArg('entryPrice'); reqArg('quantity');
        result = { demo: true, disclaimer: B.DISCLAIMER, exitPlan: B.planExitLevels(args) };
        break;
    }
    await B.logApi(db, 'POST', '/api/mcp', name, 200, '');
    return ok(res, id, result);
  } catch (e) {
    return send(res, rpcError(id, e.rpc || (e.status === 404 ? -32602 : -32603), e.message));
  }
};
module.exports.TOOLS = TOOLS;
