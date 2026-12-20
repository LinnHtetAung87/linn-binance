'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const I18N={
en:{navMarkets:'Markets',navTrade:'Trade',navPortfolio:'Portfolio',navHistory:'History',navWatchlist:'Watchlist',
 navAlerts:'Alerts',navNews:'News',navAdmin:'Admin',demoBadge:'DEMO · FICTIONAL',wallet:'Wallet',
 heroEyebrow:'⚠️ DEMO ONLY — fictional exchange, no real money, no real orders',
 startTrading:'Start demo trading',viewMarkets:'View markets',statPairs:'Trading pairs',
 statVolume:'24h volume (demo)',statBalance:'Your demo balance',statSource:'Price source',
 marketsTitle:'Markets',searchPair:'Search pair, e.g. BTC',all:'All',gainers:'Gainers',losers:'Losers',
 refresh:'Refresh',pair:'Pair',price:'Price (USDT)',change24:'24h change',high24:'24h high',low24:'24h low',
 volume24:'24h volume',trend:'Trend',noMarkets:'No pairs match.',trade:'Trade',setAlert:'Set alert',
 chartHint:'Hover / touch the chart for OHLC. Candles + volume + MA7, drawn on canvas.',
 openOrders:'Open orders',orderBook:'Order book',amount:'Amount',total:'Total',
 recentTrades:'Recent trades (demo)',buy:'Buy',sell:'Sell',marketOrder:'Market',limitOrder:'Limit',
 available:'Available',limitPrice:'Price (USDT)',totalUsdt:'Total (USDT)',
 demoOrderNote:'Demo order only. Nothing is sent to a real exchange and no real money moves.',
 portfolioTitle:'Portfolio / Wallet',resetDemo:'Reset demo wallet',estValue:'Estimated total value',
 asset:'Asset',balance:'Balance',valueUsdt:'Value (USDT)',deposit:'Deposit (demo)',withdraw:'Withdraw (demo)',
 depositNote:'Demo deposit: instantly credits your paper wallet. Never send real crypto to a demo address.',
 demoAddress:'Demo address',copy:'Copy',depositBtn:'Deposit demo funds',
 withdrawAddress:'Destination address (demo)',withdrawBtn:'Withdraw demo funds',
 walletTx:'Deposits and withdrawals',historyTitle:'Trade history',time:'Time',side:'Side',type:'Type',
 status:'Status',source:'Source',noTrades:'No demo trades yet. Place one in Trade.',
 watchlistTitle:'Watchlist',noWatch:'Nothing watched yet — tap ☆ on any market.',
 alertsTitle:'Price alerts',newAlert:'New alert',condition:'Condition',above:'Price goes above',
 below:'Price goes below',targetPrice:'Target price (USDT)',createAlert:'Create alert',
 alertNote:'Alerts are checked whenever prices refresh in this browser.',yourAlerts:'Your alerts',
 newsTitle:'Crypto news',newsNote:'Demo headlines unless the API returns live news. Not financial advice.',
 adminTitle:'Admin panel',adminLogin:'Admin login',adminPassword:'Admin password',unlock:'Unlock',logout:'Log out',
 adminNote:'The password is kept in sessionStorage for this tab only and sent as the x-admin-password header on writes. Demo trading works without it.',
 siteSettings:'Site settings',siteName:'Site name',logoText:'Logo text',heroTitleLabel:'Hero title',
 announcementLabel:'Announcement bar',heroSubtitleLabel:'Hero subtitle',colors:'Colors',
 colorAccent:'Accent (yellow)',colorHeader:'Header',colorButton:'Button',colorBg:'Background (dark mode)',
 sections:'Sections shown',saveSite:'Save site settings',resetDefaults:'Reset to defaults',
 saveNote:'Saves via the API (action=updateSite) with your admin password; if the API is unavailable the settings are kept in this browser.',
 apiLog:'API JSON log',showHide:'Show / hide',clear:'Clear',
 apiLogNote:'Every request this browser makes to /api/binance, with passwords redacted.',
 apiLive:'API (live-ish)',seedPrices:'Seed prices (simulated ticks)',filled:'FILLED',open:'OPEN',
 cancelled:'CANCELLED',triggered:'TRIGGERED',active:'ACTIVE',local:'local',apiSource:'api',
 orderPlaced:'Demo order placed',orderFilled:'Demo order filled',insufficient:'Insufficient demo balance',
 enterAmount:'Enter an amount greater than 0',enterPrice:'Enter a valid price',
 deposited:'Demo deposit credited',withdrawn:'Demo withdrawal done',copied:'Copied',
 alertCreated:'Alert created',alertHit:'🔔 Price alert hit',noAlerts:'No alerts yet.',
 noOpen:'No open orders.',cancel:'Cancel',remove:'Remove',fee:'Demo fee 0.1%',
 resetDone:'Demo wallet reset to 10,000 USDT + starter coins',confirmReset:'Reset demo wallet, orders and transactions?',
 adminUnlocked:'✓ Admin unlocked',adminLocked:'Admin locked — enter password',
 adminSaved:'Site settings saved',adminSavedLocal:'API unavailable — settings saved in this browser',
 wrongPw:'Password not accepted by the API (kept for this tab; saving may fall back to local)',
 noTx:'No deposits or withdrawals yet.',readMore:'Read',watchAdded:'Added to watchlist',
 watchRemoved:'Removed from watchlist',limitNote:'Limit order rests until the demo price crosses it.',
 estReceive:'You receive (after fee) ≈',
 navFutures:'Futures',navEarn:'Earn',navP2p:'P2P',navConvert:'Convert',navNft:'NFT',
 navLaunchpad:'Launchpad',navCopy:'Copy Trading',navBots:'Bots',navReferral:'Referral',
 futuresTitle:'Futures (DEMO)',earnTitle:'Earn (DEMO)',p2pTitle:'P2P Trading (DEMO)',
 convertTitle:'Convert (DEMO)',nftTitle:'NFT Marketplace (DEMO)',launchpadTitle:'Launchpad (DEMO)',
 copyTitle:'Copy Trading (DEMO)',botsTitle:'Trading Bots (DEMO)',referralTitle:'Referral (DEMO)',
 demoOnlyNote:'DEMO only — fictional balances, no real money, no real orders. Live prices where shown; trading is simulated.',
 long:'Long',short:'Short',leverage:'Leverage',marginUsdt:'Margin (USDT)',openPosition:'Open demo position',
 estLiquidation:'Est. liquidation price',estQuantity:'Est. quantity',entryPrice:'Entry price',markPrice:'Mark price',
 liquidationPrice:'Liquidation price',unrealizedPnl:'Unrealized PnL',positions:'Positions',noPositions:'No demo positions yet.',
 closePosition:'Close',symbol:'Symbol',openPositionsCount:'Open positions',totalMargin:'Total margin',totalPnl:'Total uPnL',
 earnProducts:'Earn products',myStakes:'My stakes',stake:'Stake',unstake:'Unstake',claim:'Claim reward',
 apy:'APY',termDays:'Term (days)',flexible:'Flexible',minAmount:'Minimum amount',accruedReward:'Accrued reward',
 noStakes:'No demo stakes yet.',noReward:'No reward to claim yet.',
 p2pOffers:'P2P offers',merchant:'Merchant',limits:'Limits (fiat)',paymentMethods:'Payment methods',
 completion:'Completion',createOffer:'Create demo offer',myP2pOrders:'My P2P orders',noP2pOrders:'No P2P orders yet.',
 fiatPrice:'Price (fiat per USDT)',minLimit:'Min limit (fiat)',maxLimit:'Max limit (fiat)',
 availableAmount:'Available (USDT)',offerSideSell:'I sell USDT (buyer buys)',offerSideBuy:'I buy USDT (seller sells)',
 youBuy:'You buy USDT',youSell:'You sell USDT',completeOrder:'Complete',pending:'PENDING',completed:'COMPLETED',
 closed:'CLOSED',outsideLimits:'Amount is outside the offer limits',paymentMethodsHint:'e.g. KBZPay, WavePay, Bank transfer',
 convertFrom:'From',convertTo:'To',swapDirection:'Swap direction',convertBtn:'Convert (DEMO)',quote:'Quote',
 rate:'Rate',feeUsdt:'Fee (USDT)',convertHistory:'Conversion history',noConversions:'No conversions yet.',
 sameAsset:'Choose two different assets',
 nftMarketplace:'Marketplace',myNfts:'My NFTs',mintNft:'Mint demo NFT',nftName:'NFT name',collection:'Collection',
 rarity:'Rarity',listForSale:'List for sale',sellPrice:'Sell price (USDT)',noNfts:'No NFTs here yet.',
 owned:'OWNED',listed:'LISTED',emojiLabel:'Emoji',
 launchpadProjects:'Projects',subscribe:'Subscribe',mySubscriptions:'My subscriptions',hardCap:'Hard cap (USDT)',
 raised:'Raised',participants:'Participants',endsAt:'Ends',tokens:'Tokens',noSubscriptions:'No subscriptions yet.',
 copyTraders:'Top demo traders',follow:'Follow',unfollow:'Unfollow',allocation:'Allocation (USDT)',
 roi30d:'ROI 30d',winRate:'Win rate',followers:'Followers',aum:'AUM (USDT)',risk:'Risk',myFollows:'My follows',
 noFollows:'Not following anyone yet.',profit:'Profit',
 createBot:'Create demo bot',botType:'Bot type',gridBot:'Grid bot',dcaBot:'DCA bot',investment:'Investment (USDT)',
 grids:'Number of grids',intervalHours:'Interval (hours)',myBots:'My bots',noBots:'No demo bots yet.',
 stopBot:'Stop bot',running:'RUNNING',stopped:'STOPPED',
 referralCode:'Your referral code',referralLink:'Your referral link',totalReferrals:'Total referrals',
 totalBonus:'Total bonus (USDT)',commissionRate:'Commission rate',inviteFriend:'Invite a friend (demo)',
 friendName:'Friend name',invite:'Invite (+10 USDT demo bonus)',setCode:'Set custom code',newCode:'New code',
 referralsList:'Your referrals',noReferrals:'No referrals yet.',bonus:'Bonus',joined:'Joined',
 invalidCode:'Code must be 3–20 letters, numbers, - or _',
 positionOpened:'Demo position opened',positionClosed:'Demo position closed',staked:'Demo stake created',
 unstaked:'Demo stake withdrawn',rewardClaimed:'Demo reward claimed',offerCreated:'Demo P2P offer created',
 p2pOrderPlaced:'Demo P2P order placed',p2pCompleted:'Demo P2P order completed',p2pCancelled:'Demo P2P order cancelled',
 converted:'Demo conversion done',nftBought:'Demo NFT bought',nftListed:'Demo NFT listed for sale',
 nftMinted:'Demo NFT minted',subscribed:'Demo subscription done',following:'Now following (demo)',
 unfollowed:'Unfollowed (demo)',botCreated:'Demo bot created',botStopped:'Demo bot stopped',
 referralInvited:'Demo referral invited (+10 USDT)',codeSet:'Referral code updated',
 fearGreed:'Fear & Greed Index',unavailable:'Unavailable',binanceLive:'Binance live prices · trading DEMO',
 coinGeckoSource:'CoinGecko prices · trading DEMO',orderBookSource:'Order book source',navOptions:"Options",navMargin:"Margin",navLoans:"Loans",navPay:"Pay",navWeb3:"Web3",navAcademy:"Academy",navVip:"VIP",navApikeys:"API Keys",navSubaccounts:"Sub-Accounts",navTax:"Tax",optionsTitle:"Options (DEMO)",marginTitle:"Margin (DEMO)",loansTitle:"Crypto Loans (DEMO)",payTitle:"Linn Pay (DEMO)",web3Title:"Web3 Wallet (DEMO)",academyTitle:"Academy (DEMO)",vipTitle:"VIP Program (DEMO)",apikeysTitle:"API Keys (DEMO)",subaccountsTitle:"Sub-Accounts (DEMO)",taxTitle:"Tax Report (DEMO)",call:"Call",put:"Put",strike:"Strike (USDT)",expiry:"Expiry",premium:"Premium (USDT)",contracts:"Contracts",buyOption:"Buy demo option",optionChain:"Option chain (DEMO)",optionPositions:"My option positions",noOptions:"No demo options yet.",settle:"Settle",breakeven:"Breakeven",maxLoss:"Max loss",payoff:"Payoff",spotPrice:"Spot price",expiryDays:"Expiry (days)",impliedVol:"IV",delta:"Delta",underlying:"Underlying",optionBought:"Demo option bought",optionSettled:"Demo option settled",totalPremium:"Total premium",optionsNote:"Demo options settle at intrinsic value against the current demo spot price. Pick a chain row to fill the form.",days:"days",settled:"SETTLED",repaid:"REPAID",revoked:"REVOKED",frozen:"FROZEN",marginBorrowed:"Borrowed (USDT)",openMargin:"Open demo margin position",closeMargin:"Close",marginPositions:"Margin positions",noMarginPositions:"No demo margin positions yet.",borrowAmount:"Borrow amount",interestRate:"Interest rate",marginOpened:"Demo margin position opened",marginClosed:"Demo margin position closed",marginNote:"Demo margin borrows USDT at a simulated rate. Closing repays the borrow plus simulated interest.",collateral:"Collateral",collateralAmount:"Collateral amount",borrowAsset:"Borrow asset",borrow:"Borrow",borrowLoan:"Borrow (demo)",repay:"Repay",loanTerm:"Term (days)",outstanding:"Outstanding",ltv:"LTV",maxBorrow:"Max borrow",liquidationLtv:"Liquidation LTV",apr:"APR",myLoans:"My loans",noLoans:"No demo loans yet.",loanBorrowed:"Demo loan borrowed",loanRepaid:"Demo loan repaid",healthFactor:"Health factor",ltvTooHigh:"LTV too high — maximum is",loanNote:"Demo loans: collateral is locked in this simulation and returned when the loan is fully repaid.",payMerchant:"Pay a merchant (demo)",merchantName:"Merchant name",merchantHint:"e.g. Linn Coffee (DEMO)",payNow:"Pay now (DEMO)",payCard:"Demo card",cardFrozen:"Card frozen",freezeCard:"Freeze card",unfreezeCard:"Unfreeze card",dailyLimit:"Daily limit (USDT)",onlineLimit:"Online limit (USDT)",saveCard:"Save card settings",cardUpdated:"Demo card updated",paymentSent:"Demo payment sent",payTransactions:"Pay transactions",noPayTx:"No demo Pay transactions yet.",cardHolder:"Card holder",note:"Note",noteHint:"Demo payment",spentToday:"Spent today",overDailyLimit:"Amount is over the daily card limit",web3Addresses:"Your demo addresses",web3Send:"Send (simulated)",web3Receive:"Receive (simulated)",recipientAddress:"Recipient address (demo)",send:"Send",receive:"Receive",dapps:"Demo dApps",connectDemo:"Connect (DEMO)",web3Tx:"Web3 transactions",noWeb3Tx:"No demo Web3 transactions yet.",receiveAmount:"Simulated receive amount",network:"Network",web3Sent:"Demo Web3 send done",web3Received:"Demo Web3 receive done",web3Note:"Demo addresses only — never send real crypto to them. Send and receive are simulated.",lessons:"Lessons",quiz:"Quiz",submitAnswer:"Submit answer",reward:"Reward",points:"Points",completedLessons:"Completed lessons",totalRewards:"Total rewards",quizCorrect:"Correct! Demo reward credited",quizWrong:"Wrong answer — try again",alreadyCompleted:"Lesson already completed",minutes:"min",level:"Level",chooseAnswer:"Choose an answer first",academyNote:"Learn, answer the quiz, earn demo USDT rewards. Education only, not financial advice.",vipTier:"Tier",currentTier:"Current tier",nextTier:"Next tier",volume30d:"30d volume (USDT)",feeDiscount:"Fee discount",makerFee:"Maker fee",takerFee:"Taker fee",benefits:"Benefits",progressToNext:"Progress to",highestTier:"You are at the highest demo VIP tier.",apiKeys:"Your API keys",createApiKey:"Create demo API key",keyName:"Key name",keyNameHint:"e.g. My dashboard",permissions:"Permissions",readPerm:"Read",tradePerm:"Trade (demo)",revoke:"Revoke",secretOnce:"Your new secret (shown once)",secretWarning:"Copy it now. For your safety it will not be shown again and is not stored in this browser.",apiKeyCreated:"Demo API key created",apiKeyRevoked:"Demo API key revoked",noApiKeys:"No demo API keys yet.",createdAt:"Created",lastUsed:"Last used",neverUsed:"Never",dismiss:"Dismiss",apiKeysNote:"Demo keys only — they cannot trade real funds. The secret is shown once when a key is created.",subAccounts:"Your sub-accounts",createSubAccount:"Create sub-account (demo)",subName:"Sub-account name",subEmail:"Email (optional, demo)",transfer:"Transfer (demo)",fromAccount:"From account",toAccount:"To account",mainAccount:"Main account",noSubAccounts:"No demo sub-accounts yet.",subCreated:"Demo sub-account created",transferDone:"Demo transfer done",sameAccount:"Choose two different accounts",taxSummary:"Tax summary",taxYear:"Tax year",totalProceeds:"Total proceeds (USDT)",totalCost:"Total cost (USDT)",realizedGain:"Realized gain / loss (USDT)",totalFees:"Total fees (USDT)",downloadCsv:"Download CSV report",taxRecords:"Tax records",noTaxRecords:"No demo tax records yet.",taxNote:"Demo summary from your paper trades. Not tax advice — check your local rules.",costBasis:"Cost basis (USDT)",gainLoss:"Gain / loss (USDT)",proceeds:"Proceeds (USDT)",binanceMirror:"Binance public mirror (data-api.binance.vision) · trading DEMO",navAdvbots:'Adv Bots',navFuturesgrid:'Futures Grid',navDual:'Dual Invest',navSharkfin:'Shark Fin',navMining:'Mining',navOtc:'OTC',navGiftcards:'Gift Cards',navRedpackets:'Red Packets',navSquare:'Square',navAnnouncements:'Announcements',advbotsTitle:'Advanced Bots (DEMO)',futuresgridTitle:'Futures Grid (DEMO)',dualTitle:'Dual Investment (DEMO)',sharkfinTitle:'Shark Fin (DEMO)',miningTitle:'Mining Pool (DEMO)',otcTitle:'OTC Desk (DEMO)',giftcardsTitle:'Gift Cards (DEMO)',redpacketsTitle:'Red Packets (DEMO)',squareTitle:'Square (DEMO)',announcementsTitle:'Announcements (DEMO)',navToolsPlus:'Tools+',toolsPlusTitle:'Tools+ (DEMO)',marketOverview:'Market overview / heatmap',riskCalc:'Risk / position-size calculator',entryPrice:'Entry price (USDT)',stopPrice:'Stop price (USDT)',targetPriceCalc:'Target price (USDT, optional)',accountSize:'Account size (USDT)',riskPct:'Risk %',calculate:'Calculate (DEMO)',airdropsTitle:'Airdrops (DEMO)',claim:'Claim',claimable:'Claimable',supportTitle:'Support center (DEMO)',ticketSubject:'Subject',ticketMessage:'Message',createTicket:'Create ticket (DEMO)',ticketCreated:'Support ticket created (demo)',closeTicket:'Close',addressBookTitle:'Address book / whitelist (DEMO)',addressLabel:'Label',network:'Network',addAddress:'Add address (DEMO)',addressAdded:'Address whitelisted (demo)',addressRemoved:'Address removed (demo)',airdropClaimed:'Airdrop claimed (demo)',gainersCount:'Gainers',losersCount:'Losers',avgChange:'Avg 24h change',volumeShare:'volume share',positionSize:'Position size',notional:'Notional (USDT)',marginRequired:'Margin required (USDT)',liquidationPrice:'Liquidation price',riskAmount:'Risk amount (USDT)',rewardAmount:'Reward amount (USDT)',riskReward:'Risk : reward',estFee:'Est. fee (USDT)',noAirdrops:'No demo airdrops.',noTickets:'No demo tickets yet.',noAddresses:'No whitelisted demo addresses yet.',spotGrid:'Advanced spot grid',lowerPrice:'Lower price (USDT)',upperPrice:'Upper price (USDT)',gridCount:'Number of grids',createAdvBot:'Create advanced bot (DEMO)',dcaAmount:'Amount per buy (USDT)',myAdvBots:'My advanced bots',noAdvBots:'No advanced bots yet.',advBotCreated:'Advanced demo bot created',advBotStopped:'Advanced demo bot stopped',backtest:'Backtest (DEMO)',runBacktest:'Run backtest',backtestDays:'Backtest days',returnPct:'Return %',tradesCount:'Trades',maxDrawdown:'Max drawdown %',equityCurve:'Equity curve (demo)',backtestDone:'Demo backtest finished',invalidRange:'Enter a valid range: lower must be below upper',direction:'Direction',neutral:'Neutral',createFuturesGrid:'Create futures grid (DEMO)',myFuturesGrids:'My futures grids',noFuturesGrids:'No futures grids yet.',fgCreated:'Futures grid created (demo)',fgStopped:'Futures grid stopped (demo)',dualProducts:'Dual investment products',settlementDate:'Settlement date',settlementAsset:'Settlement asset',myDualSubs:'My dual subscriptions',noDualSubs:'No dual subscriptions yet.',dualSubscribed:'Dual investment subscribed (demo)',dualSettled:'Dual investment settled (demo)',payout:'Payout',sharkProducts:'Shark fin products',priceRange:'Price range',aprTiers:'APR tiers',inRangeApr:'In-range APR',outRangeApr:'Out-of-range APR',mySharkSubs:'My shark fin subscriptions',noSharkSubs:'No shark fin subscriptions yet.',sharkSubscribed:'Shark fin subscribed (demo)',sharkSettled:'Shark fin settled (demo)',miningPool:'Mining pool',hashrate:'Hashrate',workers:'Workers',addWorker:'Add worker (DEMO)',workerName:'Worker name',poolStats:'Pool stats',poolHashrate:'Pool hashrate',workersOnline:'Workers online',earnings:'Earnings',unpaidEarnings:'Unpaid earnings',totalEarnings:'Total earnings',claimEarnings:'Claim earnings (DEMO)',miningClaimed:'Mining earnings claimed (demo)',workerAdded:'Mining worker added (demo)',noWorkers:'No mining workers yet.',noEarnings:'No unpaid demo earnings.',coin:'Coin',online:'ONLINE',offline:'OFFLINE',otcQuote:'OTC quote',requestQuote:'Request quote (DEMO)',quotePrice:'Quote price',spread:'Spread',quoteExpiry:'Quote expires',acceptQuote:'Accept quote (DEMO)',otcAccepted:'OTC quote accepted (demo)',otcQuoteReady:'OTC demo quote ready',noQuote:'No active quote. Request one above.',otcHistory:'OTC quote history',quoted:'QUOTED',accepted:'ACCEPTED',expired:'EXPIRED',buyGiftCard:'Buy gift card (DEMO)',giftAmount:'Gift card amount (USDT)',theme:'Theme',themeGold:'Gold',themeBirthday:'Birthday',themeThankYou:'Thank you',themeFestival:'Festival',redeem:'Redeem (DEMO)',redeemCode:'Gift card code',giftCode:'Your gift card code',myGiftCards:'My gift cards',noGiftCards:'No gift cards yet.',giftBought:'Gift card bought (demo)',giftRedeemed:'Gift card redeemed (demo)',invalidGiftCode:'Invalid or already redeemed gift card code',redeemed:'REDEEMED',createRedPacket:'Create red packet (DEMO)',totalAmount:'Total amount (USDT)',packetCount:'Number of packets',message:'Message',packetMessageHint:'e.g. Good luck! (DEMO)',myRedPackets:'Red packets',noRedPackets:'No red packets yet.',redCreated:'Red packet created (demo)',redClaimed:'Red packet claimed (demo)',claimedProgress:'Claimed',claimed:'CLAIMED',remaining:'Remaining',alreadyClaimed:'You already claimed this packet, or it is fully claimed',squareFeed:'Square feed',createPost:'Create post (DEMO)',postPlaceholder:'Share a demo market idea…',post:'Post',like:'Like',author:'Author',noPosts:'No Square posts yet.',postCreated:'Square post published (demo)',annCategory:'Category',catListing:'Listing',catMaintenance:'Maintenance',catPromotion:'Promotion',catSystem:'System',markRead:'Mark read',unread:'UNREAD',read:'READ',noAnnouncements:'No announcements in this category.',announcementRead:'Announcement marked read',enterValid:'Enter valid values greater than 0',allocationTitle:'Portfolio allocation / rebalance (DEMO)',targetWeights:'Target weights % (BTC / ETH / USDT)',planRebalance:'Plan rebalance (DEMO, no orders)',dcaPlansTitle:'Recurring buy / DCA plans (DEMO)',frequency:'Frequency',createDcaPlan:'Create DCA plan (DEMO)',journalTitle:'Trade journal (DEMO)',setup:'Setup',thesis:'Thesis / plan',emotion:'Emotion',rating:'Rating 1-5',pnlUsdt:'PnL (USDT, if closed)',addJournal:'Add journal entry (DEMO)',journalAdded:'Journal entry added (demo)',dcaCreated:'DCA plan created (demo)',dcaRan:'DCA buy simulated (demo)',runNow:'Run now (DEMO)',pause:'Pause',resume:'Resume',due:'DUE',nextRun:'Next run',invested:'Invested',acquired:'Acquired',avgPrice:'Avg price',concentration:'Concentration',stablecoin:'Stablecoin',noJournal:'No journal entries yet.',noDcaPlans:'No DCA plans yet.',winRate:'Win rate',targetsSum:'Targets must add up to 100%',screenerTitle:'Market screener (DEMO)',sortBy:'Sort by',correlationTitle:'Correlation (DEMO)',stressTitle:'Portfolio stress test (DEMO)',stressNote:'What if non-stable holdings fall 10/30/50% or rally 25%? No orders are placed.',runStress:'Run stress test (DEMO)',algoTitle:'TWAP algo orders (DEMO)',side:'Side',totalUsdt:'Total (USDT)',slices:'Slices (2-50)',intervalMins:'Interval (minutes)',createAlgo:'Create TWAP (DEMO)',algoCreated:'TWAP algo order created (demo)',algoRan:'TWAP slice simulated (demo)',algoCancelled:'TWAP cancelled (demo)',noAlgo:'No TWAP algo orders yet.',momentum:'momentum',volatility:'volatility',executed:'executed',stressChange:'change',indicatorsTitle:'Technical indicators (DEMO)',interval:'Interval',runIndicators:'Show indicators (DEMO)',tradeCostTitle:'Trade-cost estimate (DEMO)',runTradeCost:'Estimate cost (DEMO, no order)',exitPlanTitle:'Exit ladder plan (DEMO)',quantity:'Quantity',stopPct:'Stop loss %',targetPcts:'Take-profit % (comma list)',runExitPlan:'Plan exits (DEMO, no orders)',slippage:'Slippage',avgPriceLabel:'Avg price',maxLossLabel:'Max loss (USDT)'},
my:{navMarkets:'ဈေးကွက်များ',navTrade:'အရောင်းအဝယ်',navPortfolio:'ပိုက်ဆံအိတ်',navHistory:'မှတ်တမ်း',
 navWatchlist:'စောင့်ကြည့်စာရင်း',navAlerts:'သတိပေးချက်များ',navNews:'သတင်း',navAdmin:'အက်ဒမင်',
 demoBadge:'DEMO · စိတ်ကူးယဉ်',wallet:'ပိုက်ဆံအိတ်',
 heroEyebrow:'⚠️ DEMO သာ — စိတ်ကူးယဉ် exchange၊ ငွေအစစ်မဟုတ်၊ order အစစ်မဟုတ်ပါ',
 startTrading:'Demo အရောင်းအဝယ် စရန်',viewMarkets:'ဈေးကွက်များ ကြည့်ရန်',statPairs:'အရောင်းအဝယ် အတွဲများ',
 statVolume:'၂၄ နာရီ ပမာဏ (demo)',statBalance:'သင့် demo လက်ကျန်',statSource:'ဈေးနှုန်း အရင်းအမြစ်',
 marketsTitle:'ဈေးကွက်များ',searchPair:'အတွဲ ရှာရန်၊ ဥပမာ BTC',all:'အားလုံး',gainers:'တက်နေသူများ',
 losers:'ကျနေသူများ',refresh:'ပြန်ဖွင့်',pair:'အတွဲ',price:'ဈေးနှုန်း (USDT)',change24:'၂၄ နာရီ ပြောင်းလဲမှု',
 high24:'၂၄ နာရီ အမြင့်ဆုံး',low24:'၂၄ နာရီ အနိမ့်ဆုံး',volume24:'၂၄ နာရီ ပမာဏ',trend:'လမ်းကြောင်း',
 noMarkets:'ကိုက်ညီသော အတွဲ မရှိပါ။',trade:'အရောင်းအဝယ်',setAlert:'သတိပေးချက် ထားရန်',
 chartHint:'OHLC ကြည့်ရန် chart ပေါ် ထိပါ။ Candles + volume + MA7 ကို canvas ဖြင့် ဆွဲထားပါသည်။',
 openOrders:'ဖွင့်ထားသော order များ',orderBook:'Order book',amount:'ပမာဏ',total:'စုစုပေါင်း',
 recentTrades:'မကြာသေးမီ အရောင်းအဝယ် (demo)',buy:'ဝယ်',sell:'ရောင်း',marketOrder:'Market',
 limitOrder:'Limit',available:'ရရှိနိုင်သော',limitPrice:'ဈေးနှုန်း (USDT)',totalUsdt:'စုစုပေါင်း (USDT)',
 demoOrderNote:'Demo order သာ။ Exchange အစစ်သို့ ဘာမှ မပို့ပါ၊ ငွေအစစ် မရွေ့ပါ။',
 portfolioTitle:'ပိုက်ဆံအိတ် / Portfolio',resetDemo:'Demo ပိုက်ဆံအိတ် ပြန်စရန်',
 estValue:'ခန့်မှန်း စုစုပေါင်း တန်ဖိုး',asset:'Coin',balance:'လက်ကျန်',valueUsdt:'တန်ဖိုး (USDT)',
 deposit:'ငွေသွင်း (demo)',withdraw:'ငွေထုတ် (demo)',
 depositNote:'Demo ငွေသွင်း: paper wallet ထဲ ချက်ချင်း ဝင်ပါသည်။ Demo address သို့ crypto အစစ် မပို့ပါနှင့်။',
 demoAddress:'Demo address',copy:'ကူးယူ',depositBtn:'Demo ငွေ သွင်းရန်',
 withdrawAddress:'ပို့မည့် address (demo)',withdrawBtn:'Demo ငွေ ထုတ်ရန်',
 walletTx:'ငွေသွင်း / ငွေထုတ် မှတ်တမ်း',historyTitle:'အရောင်းအဝယ် မှတ်တမ်း',time:'အချိန်',
 side:'ဝယ်/ရောင်း',type:'အမျိုးအစား',status:'အခြေအနေ',source:'အရင်းအမြစ်',
 noTrades:'Demo အရောင်းအဝယ် မရှိသေးပါ။ Trade မှာ တစ်ခုထားပါ။',
 watchlistTitle:'စောင့်ကြည့်စာရင်း',noWatch:'စောင့်ကြည့်ထားတာ မရှိသေးပါ — ဈေးကွက်မှာ ☆ နှိပ်ပါ။',
 alertsTitle:'ဈေးနှုန်း သတိပေးချက်များ',newAlert:'သတိပေးချက် အသစ်',condition:'အခြေအနေ',
 above:'ဈေး အထက်တက်ရင်',below:'ဈေး အောက်ကျရင်',targetPrice:'ပစ်မှတ် ဈေးနှုန်း (USDT)',
 createAlert:'သတိပေးချက် ဖန်တီး',alertNote:'ဈေးနှုန်း ပြန်ဖွင့်တိုင်း ဤ browser တွင် စစ်ဆေးပါသည်။',
 yourAlerts:'သင့် သတိပေးချက်များ',newsTitle:'Crypto သတင်း',
 newsNote:'API က live သတင်း မပေးရင် demo ခေါင်းစဉ်များသာ။ ငွေကြေး အကြံဉာဏ် မဟုတ်ပါ။',
 adminTitle:'အက်ဒမင် panel',adminLogin:'အက်ဒမင် ဝင်ရောက်',adminPassword:'အက်ဒမင် စကားဝှက်',
 unlock:'ဖွင့်ရန်',logout:'ထွက်ရန်',
 adminNote:'စကားဝှက်ကို ဤ tab အတွက်သာ sessionStorage မှာ သိမ်းပြီး writes တွင် x-admin-password header ဖြင့် ပို့ပါသည်။ Demo အရောင်းအဝယ်အတွက် မလိုပါ။',
 siteSettings:'Site ဆက်တင်များ',siteName:'Site အမည်',logoText:'Logo စာသား',heroTitleLabel:'Hero ခေါင်းစဉ်',
 announcementLabel:'ကြေညာချက် bar',heroSubtitleLabel:'Hero စာသား',colors:'အရောင်များ',
 colorAccent:'Accent (အဝါ)',colorHeader:'Header',colorButton:'Button',colorBg:'နောက်ခံ (dark mode)',
 sections:'ပြမည့် အပိုင်းများ',saveSite:'Site ဆက်တင် သိမ်းရန်',resetDefaults:'မူလအတိုင်း ပြန်ထားရန်',
 saveNote:'API (action=updateSite) ဖြင့် အက်ဒမင် စကားဝှက်နှင့် သိမ်းပါသည်။ API မရရင် ဤ browser တွင် သိမ်းထားပါသည်။',
 apiLog:'API JSON မှတ်တမ်း',showHide:'ပြ / ဖျောက်',clear:'ရှင်းလင်း',
 apiLogNote:'ဤ browser က /api/binance သို့ ပို့သော request တိုင်း၊ စကားဝှက် ဖျောက်ထားပါသည်။',
 apiLive:'API (live-ish)',seedPrices:'Seed ဈေးနှုန်း (တုပ ticks)',filled:'ပြီးပြီ',open:'ဖွင့်ထား',
 cancelled:'ပယ်ဖျက်ပြီး',triggered:'ထိပြီ',active:'စောင့်နေ',local:'local',apiSource:'api',
 orderPlaced:'Demo order ထားပြီး',orderFilled:'Demo order ပြီးပြီ',insufficient:'Demo လက်ကျန် မလုံလောက်ပါ',
 enterAmount:'၀ ထက်ကြီးသော ပမာဏ ထည့်ပါ',enterPrice:'မှန်သော ဈေးနှုန်း ထည့်ပါ',
 deposited:'Demo ငွေသွင်း ဝင်ပြီး',withdrawn:'Demo ငွေထုတ် ပြီးပြီး',copied:'ကူးယူပြီး',
 alertCreated:'သတိပေးချက် ဖန်တီးပြီး',alertHit:'🔔 ဈေးနှုန်း သတိပေးချက် ထိပြီ',noAlerts:'သတိပေးချက် မရှိသေးပါ။',
 noOpen:'ဖွင့်ထားသော order မရှိပါ။',cancel:'ပယ်ဖျက်',remove:'ဖယ်ရှား',fee:'Demo fee 0.1%',
 resetDone:'Demo ပိုက်ဆံအိတ် 10,000 USDT + starter coins ပြန်ထားပြီး',
 confirmReset:'Demo ပိုက်ဆံအိတ်၊ order နှင့် မှတ်တမ်းများ ပြန်စမလား?',
 adminUnlocked:'✓ အက်ဒမင် ဖွင့်ပြီး',adminLocked:'အက်ဒမင် ပိတ်ထား — စကားဝှက် ထည့်ပါ',
 adminSaved:'Site ဆက်တင် သိမ်းပြီး',adminSavedLocal:'API မရပါ — ဆက်တင်ကို ဤ browser တွင် သိမ်းထားပါသည်',
 wrongPw:'API က စကားဝှက်ကို လက်မခံပါ (ဤ tab တွင် သိမ်းထားပြီး local သို့ fallback နိုင်ပါသည်)',
 noTx:'ငွေသွင်း/ထုတ် မရှိသေးပါ။',readMore:'ဖတ်ရန်',watchAdded:'စောင့်ကြည့်စာရင်းထဲ ထည့်ပြီး',
 watchRemoved:'စောင့်ကြည့်စာရင်းမှ ဖယ်ပြီး',limitNote:'Limit order သည် demo ဈေး ထိသည်အထိ စောင့်နေပါသည်။',
 estReceive:'ရရှိမည် (fee နောက်ပိုင်း) ≈',
 navFutures:'Futures',navEarn:'Earn',navP2p:'P2P',navConvert:'လဲလှယ်',navNft:'NFT',
 navLaunchpad:'Launchpad',navCopy:'Copy Trading',navBots:'Bot များ',navReferral:'Referral',
 futuresTitle:'Futures (DEMO)',earnTitle:'Earn (DEMO)',p2pTitle:'P2P အရောင်းအဝယ် (DEMO)',
 convertTitle:'လဲလှယ်ရန် (DEMO)',nftTitle:'NFT ဈေးကွက် (DEMO)',launchpadTitle:'Launchpad (DEMO)',
 copyTitle:'Copy Trading (DEMO)',botsTitle:'Trading Bot များ (DEMO)',referralTitle:'Referral (DEMO)',
 demoOnlyNote:'DEMO သာ — စိတ်ကူးယဉ် လက်ကျန်များ၊ ငွေအစစ်မဟုတ်၊ order အစစ်မဟုတ်ပါ။ ပြထားလျှင် ဈေးနှုန်း live ဖြစ်ပြီး အရောင်းအဝယ်မှာ တုပထားပါသည်။',
 long:'Long (တက်မည်)',short:'Short (ကျမည်)',leverage:'Leverage',marginUsdt:'Margin (USDT)',openPosition:'Demo position ဖွင့်ရန်',
 estLiquidation:'ခန့်မှန်း liquidation ဈေး',estQuantity:'ခန့်မှန်း ပမာဏ',entryPrice:'ဝင်ဈေး',markPrice:'Mark ဈေး',
 liquidationPrice:'Liquidation ဈေး',unrealizedPnl:'မပိတ်သေးသော အမြတ်/အရှုံး',positions:'Position များ',noPositions:'Demo position မရှိသေးပါ။',
 closePosition:'ပိတ်ရန်',symbol:'Symbol',openPositionsCount:'ဖွင့်ထားသော position',totalMargin:'စုစုပေါင်း margin',totalPnl:'စုစုပေါင်း uPnL',
 earnProducts:'Earn ထုတ်ကုန်များ',myStakes:'ကျွန်ုပ် stake များ',stake:'Stake လုပ်ရန်',unstake:'ပြန်ထုတ်ရန်',claim:'Reward ယူရန်',
 apy:'APY',termDays:'ကာလ (ရက်)',flexible:'Flexible',minAmount:'အနည်းဆုံး ပမာဏ',accruedReward:'စုဆောင်းပြီး reward',
 noStakes:'Demo stake မရှိသေးပါ။',noReward:'ယူရန် reward မရှိသေးပါ။',
 p2pOffers:'P2P offer များ',merchant:'Merchant',limits:'ကန့်သတ်ချက် (fiat)',paymentMethods:'ငွေပေးချေမှု နည်းလမ်းများ',
 completion:'ပြီးစီးနှုန်း',createOffer:'Demo offer ဖန်တီးရန်',myP2pOrders:'ကျွန်ုပ် P2P order များ',noP2pOrders:'P2P order မရှိသေးပါ။',
 fiatPrice:'ဈေးနှုန်း (USDT တစ်ခုလျှင် fiat)',minLimit:'အနည်းဆုံး ကန့်သတ် (fiat)',maxLimit:'အများဆုံး ကန့်သတ် (fiat)',
 availableAmount:'ရရှိနိုင်သော (USDT)',offerSideSell:'ကျွန်ုပ် USDT ရောင်းမည် (ဝယ်သူ ဝယ်မည်)',offerSideBuy:'ကျွန်ုပ် USDT ဝယ်မည် (ရောင်းသူ ရောင်းမည်)',
 youBuy:'သင် USDT ဝယ်မည်',youSell:'သင် USDT ရောင်းမည်',completeOrder:'ပြီးစီးရန်',pending:'စောင့်နေ',completed:'ပြီးစီးပြီး',
 closed:'ပိတ်ပြီး',outsideLimits:'ပမာဏသည် offer ကန့်သတ်ချက်ပြင်ပ ဖြစ်နေပါသည်',paymentMethodsHint:'ဥပမာ KBZPay, WavePay, Bank transfer',
 convertFrom:'မှ',convertTo:'သို့',swapDirection:'ဦးတည်ချက် လဲရန်',convertBtn:'လဲလှယ်ရန် (DEMO)',quote:'ခန့်မှန်းဈေး',
 rate:'နှုန်း',feeUsdt:'Fee (USDT)',convertHistory:'လဲလှယ်မှု မှတ်တမ်း',noConversions:'လဲလှယ်မှု မရှိသေးပါ။',
 sameAsset:'မတူသော coin နှစ်ခု ရွေးပါ',
 nftMarketplace:'ဈေးကွက်',myNfts:'ကျွန်ုပ် NFT များ',mintNft:'Demo NFT mint လုပ်ရန်',nftName:'NFT အမည်',collection:'Collection',
 rarity:'ရှားပါးမှု',listForSale:'ရောင်းရန် တင်မည်',sellPrice:'ရောင်းဈေး (USDT)',noNfts:'ဤနေရာတွင် NFT မရှိသေးပါ။',
 owned:'ပိုင်ဆိုင်',listed:'ရောင်းရန်တင်ထား',emojiLabel:'Emoji',
 launchpadProjects:'Project များ',subscribe:'Subscribe လုပ်ရန်',mySubscriptions:'ကျွန်ုပ် subscription များ',hardCap:'Hard cap (USDT)',
 raised:'စုဆောင်းပြီး',participants:'ပါဝင်သူများ',endsAt:'ပြီးဆုံးမည်',tokens:'Token များ',noSubscriptions:'Subscription မရှိသေးပါ။',
 copyTraders:'ထိပ်တန်း demo trader များ',follow:'Follow လုပ်ရန်',unfollow:'Unfollow လုပ်ရန်',allocation:'ခွဲဝေငွေ (USDT)',
 roi30d:'ROI ၃၀ ရက်',winRate:'နိုင်နှုန်း',followers:'Follower များ',aum:'AUM (USDT)',risk:'အန္တရာယ်',myFollows:'ကျွန်ုပ် follow များ',
 noFollows:'မည်သူ့ကိုမျှ follow မလုပ်သေးပါ။',profit:'အမြတ်',
 createBot:'Demo bot ဖန်တီးရန်',botType:'Bot အမျိုးအစား',gridBot:'Grid bot',dcaBot:'DCA bot',investment:'ရင်းနှီးငွေ (USDT)',
 grids:'Grid အရေအတွက်',intervalHours:'ကြားကာလ (နာရီ)',myBots:'ကျွန်ုပ် bot များ',noBots:'Demo bot မရှိသေးပါ။',
 stopBot:'Bot ရပ်ရန်',running:'လည်ပတ်နေ',stopped:'ရပ်ပြီး',
 referralCode:'သင့် referral code',referralLink:'သင့် referral link',totalReferrals:'စုစုပေါင်း referral',
 totalBonus:'စုစုပေါင်း bonus (USDT)',commissionRate:'Commission နှုန်း',inviteFriend:'သူငယ်ချင်း ဖိတ်ရန် (demo)',
 friendName:'သူငယ်ချင်း အမည်',invite:'ဖိတ်ရန် (+10 USDT demo bonus)',setCode:'ကိုယ်ပိုင် code ထားရန်',newCode:'Code အသစ်',
 referralsList:'သင့် referral များ',noReferrals:'Referral မရှိသေးပါ။',bonus:'Bonus',joined:'ဝင်ရောက်ခဲ့သည်',
 invalidCode:'Code သည် စာလုံး/ဂဏန်း/-/_ ၃–၂၀ လုံး ဖြစ်ရပါမည်',
 positionOpened:'Demo position ဖွင့်ပြီး',positionClosed:'Demo position ပိတ်ပြီး',staked:'Demo stake ဖန်တီးပြီး',
 unstaked:'Demo stake ပြန်ထုတ်ပြီး',rewardClaimed:'Demo reward ယူပြီး',offerCreated:'Demo P2P offer ဖန်တီးပြီး',
 p2pOrderPlaced:'Demo P2P order ထားပြီး',p2pCompleted:'Demo P2P order ပြီးစီးပြီး',p2pCancelled:'Demo P2P order ပယ်ဖျက်ပြီး',
 converted:'Demo လဲလှယ်မှု ပြီးပြီး',nftBought:'Demo NFT ဝယ်ပြီး',nftListed:'Demo NFT ရောင်းရန် တင်ပြီး',
 nftMinted:'Demo NFT mint ပြီးပြီး',subscribed:'Demo subscription ပြီးပြီး',following:'Follow လုပ်နေပါပြီ (demo)',
 unfollowed:'Unfollow လုပ်ပြီး (demo)',botCreated:'Demo bot ဖန်တီးပြီး',botStopped:'Demo bot ရပ်ပြီး',
 referralInvited:'Demo referral ဖိတ်ပြီး (+10 USDT)',codeSet:'Referral code ပြင်ပြီး',
 fearGreed:'ကြောက်ရွံ့ / လောဘ Index',unavailable:'မရရှိနိုင်ပါ',binanceLive:'Binance live ဈေးနှုန်း · အရောင်းအဝယ် DEMO',
 coinGeckoSource:'CoinGecko ဈေးနှုန်း · အရောင်းအဝယ် DEMO',orderBookSource:'Order book အရင်းအမြစ်',navOptions:"Options",navMargin:"Margin",navLoans:"ချေးငွေ",navPay:"Pay",navWeb3:"Web3",navAcademy:"Academy",navVip:"VIP",navApikeys:"API Key များ",navSubaccounts:"Sub-Account များ",navTax:"အခွန်",optionsTitle:"Options (DEMO)",marginTitle:"Margin (DEMO)",loansTitle:"Crypto ချေးငွေ (DEMO)",payTitle:"Linn Pay (DEMO)",web3Title:"Web3 ပိုက်ဆံအိတ် (DEMO)",academyTitle:"Academy (DEMO)",vipTitle:"VIP Program (DEMO)",apikeysTitle:"API Key များ (DEMO)",subaccountsTitle:"Sub-Account များ (DEMO)",taxTitle:"အခွန် အစီရင်ခံစာ (DEMO)",call:"Call (တက်မည်)",put:"Put (ကျမည်)",strike:"Strike ဈေး (USDT)",expiry:"သက်တမ်းကုန်ရက်",premium:"Premium (USDT)",contracts:"Contract အရေအတွက်",buyOption:"Demo option ဝယ်ရန်",optionChain:"Option chain (DEMO)",optionPositions:"ကျွန်ုပ် option position များ",noOptions:"Demo option မရှိသေးပါ။",settle:"Settle လုပ်ရန်",breakeven:"Breakeven ဈေး",maxLoss:"အများဆုံး အရှုံး",payoff:"ရရှိမည့် ပမာဏ",spotPrice:"လက်ရှိ ဈေး",expiryDays:"သက်တမ်း (ရက်)",impliedVol:"IV",delta:"Delta",underlying:"အခြေခံ coin",optionBought:"Demo option ဝယ်ပြီး",optionSettled:"Demo option settle ပြီးပြီး",totalPremium:"စုစုပေါင်း premium",days:"ရက်",settled:"SETTLE ပြီးပြီး",repaid:"ပြန်ဆပ်ပြီး",revoked:"ပယ်ဖျက်ပြီး",frozen:"ရပ်ထားသည်",optionsNote:"Demo option များကို လက်ရှိ demo spot ဈေးဖြင့် intrinsic value အတိုင်း settle လုပ်ပါသည်။ Chain row ကို နှိပ်ရင် form ပြည့်ပါမည်။",marginBorrowed:"ချေးယူထားသော (USDT)",openMargin:"Demo margin position ဖွင့်ရန်",closeMargin:"ပိတ်ရန်",marginPositions:"Margin position များ",noMarginPositions:"Demo margin position မရှိသေးပါ။",borrowAmount:"ချေးယူမည့် ပမာဏ",interestRate:"အတိုးနှုန်း",marginOpened:"Demo margin position ဖွင့်ပြီး",marginClosed:"Demo margin position ပိတ်ပြီး",marginNote:"Demo margin သည် တုပထားသော နှုန်းဖြင့် USDT ချေးယူပါသည်။ ပိတ်ရင် ချေးငွေနှင့် တုပအတိုးကို ပြန်ဆပ်ပါသည်။",collateral:"အပေါင်",collateralAmount:"အပေါင် ပမာဏ",borrowAsset:"ချေးယူမည့် coin",borrow:"ချေးယူရန်",borrowLoan:"ချေးယူရန် (demo)",repay:"ပြန်ဆပ်ရန်",loanTerm:"ကာလ (ရက်)",outstanding:"ကျန်ရှိသော ချေးငွေ",ltv:"LTV",maxBorrow:"အများဆုံး ချေးယူနိုင်",liquidationLtv:"Liquidation LTV",apr:"APR",myLoans:"ကျွန်ုပ် ချေးငွေများ",noLoans:"Demo ချေးငွေ မရှိသေးပါ။",loanBorrowed:"Demo ချေးငွေ ချေးယူပြီး",loanRepaid:"Demo ချေးငွေ ပြန်ဆပ်ပြီး",healthFactor:"Health factor",ltvTooHigh:"LTV မြင့်လွန်းပါသည် — အများဆုံးမှာ",loanNote:"Demo ချေးငွေ: အပေါင်ကို ဤ တုပမှုတွင် ပိတ်ထားပြီး ချေးငွေ အပြည့်ပြန်ဆပ်ရင် ပြန်ပေးပါသည်။",payMerchant:"Merchant သို့ ပေးချေရန် (demo)",merchantName:"Merchant အမည်",merchantHint:"ဥပမာ Linn Coffee (DEMO)",payNow:"ယခု ပေးချေရန် (DEMO)",payCard:"Demo card",cardFrozen:"Card ရပ်ထားသည်",freezeCard:"Card ရပ်ရန်",unfreezeCard:"Card ပြန်ဖွင့်ရန်",dailyLimit:"နေ့စဉ် ကန့်သတ် (USDT)",onlineLimit:"Online ကန့်သတ် (USDT)",saveCard:"Card ဆက်တင် သိမ်းရန်",cardUpdated:"Demo card ပြင်ပြီး",paymentSent:"Demo ပေးချေမှု ပို့ပြီး",payTransactions:"Pay မှတ်တမ်းများ",noPayTx:"Demo Pay မှတ်တမ်း မရှိသေးပါ။",cardHolder:"Card ပိုင်ရှင်",note:"မှတ်ချက်",noteHint:"Demo ပေးချေမှု",spentToday:"ယနေ့ သုံးပြီး",overDailyLimit:"ပမာဏသည် နေ့စဉ် card ကန့်သတ်ထက် ကျော်နေပါသည်",web3Addresses:"သင့် demo address များ",web3Send:"ပို့ရန် (တုပ)",web3Receive:"လက်ခံရန် (တုပ)",recipientAddress:"လက်ခံမည့်သူ address (demo)",send:"ပို့ရန်",receive:"လက်ခံရန်",dapps:"Demo dApp များ",connectDemo:"ချိတ်ဆက်ရန် (DEMO)",web3Tx:"Web3 မှတ်တမ်းများ",noWeb3Tx:"Demo Web3 မှတ်တမ်း မရှိသေးပါ။",receiveAmount:"တုပ လက်ခံမည့် ပမာဏ",network:"Network",web3Sent:"Demo Web3 ပို့ပြီး",web3Received:"Demo Web3 လက်ခံပြီး",web3Note:"Demo address များသာ — crypto အစစ် မပို့ပါနှင့်။ ပို့ခြင်းနှင့် လက်ခံခြင်းမှာ တုပထားပါသည်။",lessons:"သင်ခန်းစာများ",quiz:"Quiz",submitAnswer:"အဖြေ တင်ရန်",reward:"Reward",points:"အမှတ်များ",completedLessons:"ပြီးစီးသော သင်ခန်းစာ",totalRewards:"စုစုပေါင်း reward",quizCorrect:"မှန်ပါသည်! Demo reward ဝင်ပြီး",quizWrong:"အဖြေ မှားပါသည် — ထပ်ကြိုးစားပါ",alreadyCompleted:"သင်ခန်းစာ ပြီးစီးပြီးသားပါ",minutes:"မိနစ်",level:"အဆင့်",chooseAnswer:"အဖြေတစ်ခု အရင် ရွေးပါ",academyNote:"သင်ယူပါ၊ quiz ဖြေပါ၊ demo USDT reward ရယူပါ။ ပညာရေးအတွက်သာ၊ ငွေကြေး အကြံဉာဏ် မဟုတ်ပါ။",vipTier:"အဆင့်",currentTier:"လက်ရှိ အဆင့်",nextTier:"နောက် အဆင့်",volume30d:"၃၀ ရက် ပမာဏ (USDT)",feeDiscount:"Fee လျှော့စျေး",makerFee:"Maker fee",takerFee:"Taker fee",benefits:"အကျိုးခံစားခွင့်များ",progressToNext:"တိုးတက်မှု —",highestTier:"အမြင့်ဆုံး demo VIP အဆင့်မှာ ရှိနေပါပြီ။",apiKeys:"သင့် API key များ",createApiKey:"Demo API key ဖန်တီးရန်",keyName:"Key အမည်",keyNameHint:"ဥပမာ My dashboard",permissions:"ခွင့်ပြုချက်များ",readPerm:"ဖတ်ရန်",tradePerm:"အရောင်းအဝယ် (demo)",revoke:"ပယ်ဖျက်ရန်",secretOnce:"သင့် secret အသစ် (တစ်ကြိမ်သာ ပြပါသည်)",secretWarning:"ယခု ကူးယူထားပါ။ လုံခြုံရေးအတွက် ထပ်မပြတော့ပါ၊ ဤ browser တွင် မသိမ်းထားပါ။",apiKeyCreated:"Demo API key ဖန်တီးပြီး",apiKeyRevoked:"Demo API key ပယ်ဖျက်ပြီး",noApiKeys:"Demo API key မရှိသေးပါ။",createdAt:"ဖန်တီးခဲ့သည်",lastUsed:"နောက်ဆုံး သုံးခဲ့သည်",neverUsed:"မသုံးရသေးပါ",dismiss:"ပိတ်ရန်",apiKeysNote:"Demo key များသာ — ငွေအစစ် အရောင်းအဝယ် မလုပ်နိုင်ပါ။ Key ဖန်တီးချိန်မှာ secret ကို တစ်ကြိမ်သာ ပြပါသည်။",subAccounts:"သင့် sub-account များ",createSubAccount:"Sub-account ဖန်တီးရန် (demo)",subName:"Sub-account အမည်",subEmail:"Email (မထည့်လည်းရ၊ demo)",transfer:"လွှဲရန် (demo)",fromAccount:"မှ account",toAccount:"သို့ account",mainAccount:"အဓိက account",noSubAccounts:"Demo sub-account မရှိသေးပါ။",subCreated:"Demo sub-account ဖန်တီးပြီး",transferDone:"Demo လွှဲမှု ပြီးပြီး",sameAccount:"မတူသော account နှစ်ခု ရွေးပါ",taxSummary:"အခွန် အကျဉ်းချုပ်",taxYear:"အခွန် နှစ်",totalProceeds:"စုစုပေါင်း ရရှိငွေ (USDT)",totalCost:"စုစုပေါင်း ကုန်ကျငွေ (USDT)",realizedGain:"အမြတ် / အရှုံး (USDT)",totalFees:"စုစုပေါင်း fee (USDT)",downloadCsv:"CSV အစီရင်ခံစာ download လုပ်ရန်",taxRecords:"အခွန် မှတ်တမ်းများ",noTaxRecords:"Demo အခွန် မှတ်တမ်း မရှိသေးပါ။",taxNote:"Paper trade များမှ demo အကျဉ်းချုပ်။ အခွန် အကြံဉာဏ် မဟုတ်ပါ — ဒေသစည်းမျဉ်း စစ်ပါ။",costBasis:"ကုန်ကျအရင်း (USDT)",gainLoss:"အမြတ် / အရှုံး (USDT)",proceeds:"ရရှိငွေ (USDT)",binanceMirror:"Binance public mirror (data-api.binance.vision) · အရောင်းအဝယ် DEMO",navAdvbots:'Adv Bot များ',navFuturesgrid:'Futures Grid',navDual:'Dual Invest',navSharkfin:'Shark Fin',navMining:'Mining',navOtc:'OTC',navGiftcards:'Gift Card များ',navRedpackets:'Red Packet များ',navSquare:'Square',navAnnouncements:'ကြေညာချက်များ',advbotsTitle:'အဆင့်မြင့် Bot များ (DEMO)',futuresgridTitle:'Futures Grid (DEMO)',dualTitle:'Dual Investment (DEMO)',sharkfinTitle:'Shark Fin (DEMO)',miningTitle:'Mining Pool (DEMO)',otcTitle:'OTC Desk (DEMO)',giftcardsTitle:'Gift Card များ (DEMO)',redpacketsTitle:'Red Packet များ (DEMO)',squareTitle:'Square (DEMO)',announcementsTitle:'ကြေညာချက်များ (DEMO)',navToolsPlus:'Tools+',toolsPlusTitle:'Tools+ (DEMO)',marketOverview:'ဈေးကွက် အနှစ်ချုပ် / heatmap',riskCalc:'အန္တရာယ် / position အရွယ်အစား တွက်ချက်ကိရိယာ',entryPrice:'ဝင်ဈေး (USDT)',stopPrice:'Stop ဈေး (USDT)',targetPriceCalc:'ပစ်မှတ်ဈေး (USDT၊ မထည့်လည်းရ)',accountSize:'အကောင့် အရွယ်အစား (USDT)',riskPct:'အန္တရာယ် %',calculate:'တွက်ချက်ရန် (DEMO)',airdropsTitle:'Airdrop များ (DEMO)',claim:'ထုတ်ယူရန်',claimable:'ထုတ်ယူနိုင်',supportTitle:'အကူအညီဌာန (DEMO)',ticketSubject:'ခေါင်းစဉ်',ticketMessage:'မက်ဆေ့ချ်',createTicket:'Ticket ဖန်တီးရန် (DEMO)',ticketCreated:'Support ticket ဖန်တီးပြီး (demo)',closeTicket:'ပိတ်ရန်',addressBookTitle:'လိပ်စာစာအုပ် / whitelist (DEMO)',addressLabel:'အညွှန်း',network:'ကွန်ရက်',addAddress:'လိပ်စာ ထည့်ရန် (DEMO)',addressAdded:'လိပ်စာ whitelist ထည့်ပြီး (demo)',addressRemoved:'လိပ်စာ ဖယ်ရှားပြီး (demo)',airdropClaimed:'Airdrop ထုတ်ယူပြီး (demo)',gainersCount:'တက်သော coin',losersCount:'ကျသော coin',avgChange:'ပျမ်းမျှ 24h အပြောင်းအလဲ',volumeShare:'volume ဝေစု',positionSize:'Position အရွယ်အစား',notional:'Notional (USDT)',marginRequired:'လိုအပ်သော margin (USDT)',liquidationPrice:'Liquidation ဈေး',riskAmount:'အန္တရာယ် ပမာဏ (USDT)',rewardAmount:'ဆု ပမာဏ (USDT)',riskReward:'အန္တရာယ် : ဆု',estFee:'ခန့်မှန်း fee (USDT)',noAirdrops:'Demo airdrop မရှိပါ။',noTickets:'Demo ticket မရှိသေးပါ။',noAddresses:'Whitelist demo လိပ်စာ မရှိသေးပါ။',spotGrid:'အဆင့်မြင့် spot grid',lowerPrice:'အောက် ဈေးနှုန်း (USDT)',upperPrice:'အပေါ် ဈေးနှုန်း (USDT)',gridCount:'Grid အရေအတွက်',createAdvBot:'အဆင့်မြင့် bot ဖန်တီးရန် (DEMO)',dcaAmount:'တစ်ကြိမ်ဝယ် ပမာဏ (USDT)',myAdvBots:'ကျွန်ုပ်၏ အဆင့်မြင့် bot များ',noAdvBots:'အဆင့်မြင့် bot မရှိသေးပါ။',advBotCreated:'အဆင့်မြင့် demo bot ဖန်တီးပြီး',advBotStopped:'အဆင့်မြင့် demo bot ရပ်ပြီး',backtest:'Backtest (DEMO)',runBacktest:'Backtest စမ်းရန်',backtestDays:'Backtest ရက်',returnPct:'အမြတ် %',tradesCount:'အရောင်းအဝယ် အကြိမ်',maxDrawdown:'အများဆုံး ကျဆင်းမှု %',equityCurve:'Equity curve (demo)',backtestDone:'Demo backtest ပြီးပြီး',invalidRange:'မှန်ကန်သော range ထည့်ပါ: အောက်ဈေးသည် အပေါ်ဈေးထက် နည်းရမည်',direction:'ဦးတည်ချက်',neutral:'Neutral',createFuturesGrid:'Futures grid ဖန်တီးရန် (DEMO)',myFuturesGrids:'ကျွန်ုပ်၏ futures grid များ',noFuturesGrids:'Futures grid မရှိသေးပါ။',fgCreated:'Futures grid ဖန်တီးပြီး (demo)',fgStopped:'Futures grid ရပ်ပြီး (demo)',dualProducts:'Dual investment product များ',settlementDate:'အပြီးသတ် ရက်စွဲ',settlementAsset:'အပြီးသတ် asset',myDualSubs:'ကျွန်ုပ်၏ dual subscription များ',noDualSubs:'Dual subscription မရှိသေးပါ။',dualSubscribed:'Dual investment subscribe ပြီးပြီး (demo)',dualSettled:'Dual investment အပြီးသတ်ပြီး (demo)',payout:'ထုတ်ပေးငွေ',sharkProducts:'Shark fin product များ',priceRange:'ဈေးနှုန်း range',aprTiers:'APR အဆင့်များ',inRangeApr:'Range အတွင်း APR',outRangeApr:'Range အပြင် APR',mySharkSubs:'ကျွန်ုပ်၏ shark fin subscription များ',noSharkSubs:'Shark fin subscription မရှိသေးပါ။',sharkSubscribed:'Shark fin subscribe ပြီးပြီး (demo)',sharkSettled:'Shark fin အပြီးသတ်ပြီး (demo)',miningPool:'Mining pool',hashrate:'Hashrate',workers:'Worker များ',addWorker:'Worker ထည့်ရန် (DEMO)',workerName:'Worker အမည်',poolStats:'Pool စာရင်း',poolHashrate:'Pool hashrate',workersOnline:'Online worker များ',earnings:'ဝင်ငွေ',unpaidEarnings:'မထုတ်ရသေးသော ဝင်ငွေ',totalEarnings:'စုစုပေါင်း ဝင်ငွေ',claimEarnings:'ဝင်ငွေ ထုတ်ရန် (DEMO)',miningClaimed:'Mining ဝင်ငွေ ထုတ်ပြီး (demo)',workerAdded:'Mining worker ထည့်ပြီး (demo)',noWorkers:'Mining worker မရှိသေးပါ။',noEarnings:'မထုတ်ရသေးသော demo ဝင်ငွေ မရှိပါ။',coin:'Coin',online:'ONLINE',offline:'OFFLINE',otcQuote:'OTC quote',requestQuote:'Quote တောင်းရန် (DEMO)',quotePrice:'Quote ဈေးနှုန်း',spread:'Spread',quoteExpiry:'Quote သက်တမ်းကုန်ချိန်',acceptQuote:'Quote လက်ခံရန် (DEMO)',otcAccepted:'OTC quote လက်ခံပြီး (demo)',otcQuoteReady:'OTC demo quote ရပါပြီ',noQuote:'Active quote မရှိပါ။ အပေါ်မှာ တောင်းပါ။',otcHistory:'OTC quote မှတ်တမ်း',quoted:'QUOTED',accepted:'လက်ခံပြီး',expired:'သက်တမ်းကုန်ပြီး',buyGiftCard:'Gift card ဝယ်ရန် (DEMO)',giftAmount:'Gift card ပမာဏ (USDT)',theme:'Theme',themeGold:'ရွှေ',themeBirthday:'မွေးနေ့',themeThankYou:'ကျေးဇူးတင်ပါသည်',themeFestival:'ပွဲတော်',redeem:'Redeem လုပ်ရန် (DEMO)',redeemCode:'Gift card code',giftCode:'သင့် gift card code',myGiftCards:'ကျွန်ုပ်၏ gift card များ',noGiftCards:'Gift card မရှိသေးပါ။',giftBought:'Gift card ဝယ်ပြီး (demo)',giftRedeemed:'Gift card redeem ပြီးပြီး (demo)',invalidGiftCode:'Gift card code မှားနေသည် သို့မဟုတ် redeem ပြီးသားပါ',redeemed:'REDEEM ပြီးပြီး',createRedPacket:'Red packet ဖန်တီးရန် (DEMO)',totalAmount:'စုစုပေါင်း ပမာဏ (USDT)',packetCount:'Packet အရေအတွက်',message:'စာသား',packetMessageHint:'ဥပမာ ကံကောင်းပါစေ! (DEMO)',myRedPackets:'Red packet များ',noRedPackets:'Red packet မရှိသေးပါ။',redCreated:'Red packet ဖန်တီးပြီး (demo)',redClaimed:'Red packet ထုတ်ပြီး (demo)',claimedProgress:'ထုတ်ပြီး',claimed:'ထုတ်ပြီး',remaining:'ကျန်ရှိသော',alreadyClaimed:'ဤ packet ကို ထုတ်ပြီးသားပါ သို့မဟုတ် အားလုံး ထုတ်ပြီးပါပြီ',squareFeed:'Square feed',createPost:'Post တင်ရန် (DEMO)',postPlaceholder:'Demo market အကြံ မျှဝေပါ…',post:'Post တင်ရန်',like:'Like',author:'ရေးသားသူ',noPosts:'Square post မရှိသေးပါ။',postCreated:'Square post တင်ပြီး (demo)',annCategory:'အမျိုးအစား',catListing:'Listing',catMaintenance:'Maintenance',catPromotion:'Promotion',catSystem:'System',markRead:'ဖတ်ပြီး မှတ်ရန်',unread:'မဖတ်ရသေး',read:'ဖတ်ပြီး',noAnnouncements:'ဤအမျိုးအစားတွင် ကြေညာချက် မရှိပါ။',announcementRead:'ကြေညာချက်ကို ဖတ်ပြီး မှတ်လိုက်ပါပြီ',enterValid:'0 ထက် ကြီးသော မှန်ကန်သည့် တန်ဖိုး ထည့်ပါ',allocationTitle:'Portfolio ခွဲဝေမှု / rebalance (DEMO)',targetWeights:'ပစ်မှတ် % (BTC / ETH / USDT)',planRebalance:'Rebalance စီစဉ်ရန် (DEMO, order မတင်ပါ)',dcaPlansTitle:'အပတ်စဉ် ဝယ် / DCA plan များ (DEMO)',frequency:'အကြိမ်နှုန်း',createDcaPlan:'DCA plan ဖန်တီးရန် (DEMO)',journalTitle:'အရောင်းအဝယ် မှတ်တမ်း (DEMO)',setup:'Setup',thesis:'အစီအစဉ် / အကြောင်းပြချက်',emotion:'စိတ်ခံစားချက်',rating:'အဆင့် 1-5',pnlUsdt:'PnL (USDT, ပိတ်ပြီးရင်)',addJournal:'မှတ်တမ်း ထည့်ရန် (DEMO)',journalAdded:'မှတ်တမ်း ထည့်ပြီး (demo)',dcaCreated:'DCA plan ဖန်တီးပြီး (demo)',dcaRan:'DCA ဝယ်မှု တုပပြီး (demo)',runNow:'ယခု run ရန် (DEMO)',pause:'ရပ်ရန်',resume:'ပြန်စရန်',due:'ရောက်နေပြီ',nextRun:'နောက် run',invested:'ရင်းနှီးပြီး',acquired:'ရရှိပြီး',avgPrice:'ပျမ်းမျှ ဈေး',concentration:'စုစည်းမှု',stablecoin:'Stablecoin',noJournal:'မှတ်တမ်း မရှိသေးပါ။',noDcaPlans:'DCA plan မရှိသေးပါ။',winRate:'နိုင်နှုန်း',targetsSum:'ပစ်မှတ်များ စုစုပေါင်း 100% ဖြစ်ရမည်',screenerTitle:'ဈေးကွက် screener (DEMO)',sortBy:'စီရန်',correlationTitle:'Correlation (DEMO)',stressTitle:'Portfolio stress test (DEMO)',stressNote:'Stablecoin မဟုတ်သော holding များ 10/30/50% ကျရင် သို့မဟုတ် 25% တက်ရင် ဘာဖြစ်မလဲ? Order မတင်ပါ။',runStress:'Stress test စမ်းရန် (DEMO)',algoTitle:'TWAP algo order များ (DEMO)',side:'ဘက်',totalUsdt:'စုစုပေါင်း (USDT)',slices:'Slice အရေအတွက် (2-50)',intervalMins:'ကြားကာလ (မိနစ်)',createAlgo:'TWAP ဖန်တီးရန် (DEMO)',algoCreated:'TWAP algo order ဖန်တီးပြီး (demo)',algoRan:'TWAP slice တုပပြီး (demo)',algoCancelled:'TWAP ပယ်ဖျက်ပြီး (demo)',noAlgo:'TWAP algo order မရှိသေးပါ။',momentum:'momentum',volatility:'မတည်ငြိမ်မှု',executed:'လုပ်ဆောင်ပြီး',stressChange:'အပြောင်းအလဲ',indicatorsTitle:'Technical indicator များ (DEMO)',interval:'ကြားကာလ',runIndicators:'Indicator ပြရန် (DEMO)',tradeCostTitle:'အရောင်းအဝယ် ကုန်ကျမှု ခန့်မှန်းချက် (DEMO)',runTradeCost:'ကုန်ကျမှု ခန့်မှန်းရန် (DEMO, order မတင်ပါ)',exitPlanTitle:'ထွက်ရန် အဆင့်ဆင့် အစီအစဉ် (DEMO)',quantity:'အရေအတွက်',stopPct:'Stop loss %',targetPcts:'Take-profit % (ကော်မာဖြင့်)',runExitPlan:'ထွက်ရန် စီစဉ်ရန် (DEMO, order မတင်ပါ)',slippage:'Slippage',avgPriceLabel:'ပျမ်းမျှ ဈေး',maxLossLabel:'အများဆုံး အရှုံး (USDT)'}};
let lang=localStorage.getItem('lbx_lang')||'en';
const t=k=>(I18N[lang]&&I18N[lang][k])||I18N.en[k]||k;

// Fallback seed markets (used when /api/binance is unavailable)
const SEED=[
 ['BTC','Bitcoin',97420,2.4],['ETH','Ethereum',3418,3.1],['BNB','BNB',695,1.2],['SOL','Solana',214,-1.8],
 ['XRP','XRP',2.31,5.6],['DOGE','Dogecoin',0.321,-3.2],['ADA','Cardano',0.98,1.9],['AVAX','Avalanche',38.4,-0.7],
 ['LINK','Chainlink',22.6,4.3],['DOT','Polkadot',7.12,-1.1],['MATIC','Polygon',0.452,0.8],['LTC','Litecoin',104.5,1.5],
 ['NEAR','NEAR Protocol',5.21,6.2],['UNI','Uniswap',13.84,-2.4],['ATOM','Cosmos',8.93,0.4],['XLM','Stellar',0.441,2.9],
 ['TRX','TRON',0.263,0.6],['SHIB','Shiba Inu',0.0000214,-4.1],['PEPE','Pepe',0.0000187,9.8],['ARB','Arbitrum',0.784,-2.9]
];
const COIN_COLORS={BTC:'#f7931a',ETH:'#627eea',BNB:'#f0b90b',SOL:'#9945ff',XRP:'#25a4e9',DOGE:'#c2a633',
 ADA:'#0033ad',AVAX:'#e84142',LINK:'#2a5ada',DOT:'#e6007a',MATIC:'#8247e5',LTC:'#345d9d',NEAR:'#00ec97',
 UNI:'#ff007a',ATOM:'#6f7390',XLM:'#14b6e7',TRX:'#ff060a',SHIB:'#ffa409',PEPE:'#3d8130',ARB:'#28a0f0',USDT:'#26a17b'};
function seedMarkets(){return SEED.map((s,i)=>{const p=s[2];return{symbol:s[0]+'USDT',base:s[0],quote:'USDT',
 name:s[1],price:p,change24h:s[3],high24h:p*(1+Math.abs(s[3])/100+0.012),low24h:p*(1-Math.abs(s[3])/100-0.01),
 volume24h:Math.round((SEED.length-i)*18400000*(1+Math.abs(s[3])/10))};});}
const SEED_NEWS=[
 {title:'[DEMO] Bitcoin holds near highs as demo traders watch ETF flows',source:'Linn Demo Wire',summary:'Fictional headline for this demo exchange. Prices here are simulated or live-ish market data only — no real trading happens.'},
 {title:'[DEMO] Ethereum upgrade chatter lifts altcoins in paper portfolios',source:'Linn Demo Wire',summary:'Demo summary: learners use the paper wallet to practise entries, exits and position sizing without risk.'},
 {title:'[DEMO] Stablecoin volumes climb as users park demo USDT',source:'Linn Demo Wire',summary:'Fictional story. In this app USDT is a demo balance you can deposit and withdraw freely.'},
 {title:'[DEMO] How limit orders work: a 60-second refresher',source:'Linn Learn',summary:'A limit order rests in the book until price crosses it. Try one in the Trade view and watch it fill on a tick.'},
 {title:'[DEMO] Risk basics: position size beats prediction',source:'Linn Learn',summary:'Demo education only, not financial advice. Never trade money you cannot afford to lose.'},
 {title:'[DEMO] Solana, XRP and PEPE lead the demo gainers board',source:'Linn Demo Wire',summary:'Fictional market colour generated for the demo news section.'}];
const DEFAULT_SITE={siteName:'Linn Binance',logoText:'DEMO EXCHANGE',heroTitle:'Trade crypto, demo style.',
 heroSubtitle:'Live Binance public data (data-api.binance.vision mirror; CoinGecko fallback), simulated orders and a fictional 100,000 USDT demo balance. No real money, ever.',
 announcement:'⚠️ DEMO fictional exchange — no real money, no real crypto, not affiliated with Binance.',
 colors:{accent:'#f0b90b',header:'#181a20',button:'#f0b90b',background:'#0b0e11',bg:'#0b0e11'},
 sections:{hero:true,markets:true,trade:true,portfolio:true,history:true,watchlist:true,alerts:true,news:true,futures:true,earn:true,p2p:true,convert:true,nft:true,launchpad:true,copy:true,bots:true,referral:true,options:true,margin:true,loans:true,pay:true,web3:true,academy:true,vip:true,apikeys:true,subaccounts:true,tax:true,advbots:true,futuresgrid:true,dual:true,sharkfin:true,mining:true,otc:true,giftcards:true,redpackets:true,square:true,announcements:true},
 footerText:'© Linn Binance — DEMO fictional exchange for learning. Not affiliated with Binance. No real money, no real crypto, not financial advice.'};
function mergeSite(stored){const out=JSON.parse(JSON.stringify(DEFAULT_SITE));if(!stored)return out;
 (function m(d,s){for(const k of Object.keys(s||{})){const v=s[k];
  if(v&&typeof v==='object'&&!Array.isArray(v)&&d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k]))m(d[k],v);
  else if(v!==undefined&&v!==null&&v!=='')d[k]=v;}})(out,stored);return out;}
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const seedWallet=()=>({USDT:10000,BTC:0.25,ETH:2.5,BNB:10,SOL:20});
const state={
 site:mergeSite(load('lbx_site',null)), markets:seedMarkets(), marketsLive:false, klinesLive:false,
 symbol:localStorage.getItem('lbx_symbol')||'BTCUSDT', interval:'1h', side:'buy', otype:'market',
 marketFilter:'all', klines:[], book:null, recent:[],
 wallet:load('lbx_wallet',null)||seedWallet(), orders:load('lbx_orders',[]),
 watchlist:load('lbx_watchlist',['BTCUSDT','ETHUSDT','BNBUSDT']), alerts:load('lbx_alerts',[]),
 txns:load('lbx_txns',[]), news:SEED_NEWS, adminPw:sessionStorage.getItem('lbx_admin_pw')||'',
 adminUnlocked:!!sessionStorage.getItem('lbx_admin_pw'), view:'markets',
 extras:null, extrasLive:false, futSide:'long', optType:'call', marginSide:'long', lastApiSecret:'', fearGreed:null,
 marketsSource:'', klinesSource:'', bookSource:''};
state.extras=normalizeExtras(load('lbx_extras',null));
if(!state.orders.length){state.orders=[
 {id:'demo-seed-1',time:Date.now()-86400000*2,symbol:'BTCUSDT',side:'buy',type:'market',price:95100,amount:0.05,total:4755,status:'FILLED',source:'local'},
 {id:'demo-seed-2',time:Date.now()-86400000,symbol:'ETHUSDT',side:'buy',type:'limit',price:3300,amount:1.5,total:4950,status:'FILLED',source:'local'}];
 save('lbx_orders',state.orders);}
const market=sym=>state.markets.find(m=>m.symbol===(sym||state.symbol))||state.markets[0];
const priceOf=asset=>asset==='USDT'?1:((state.markets.find(m=>m.base===asset)||{}).price||0);
function fmtPrice(p){if(p==null||isNaN(p))return '—';p=+p;
 if(p>=1000)return p.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
 if(p>=1)return p.toFixed(p>=100?2:4).replace(/0+$/,'').replace(/\.$/,'.00');
 return p.toFixed(8).replace(/0+$/,'').replace(/\.$/,'');}
const fmtNum=(n,d)=>Number(n||0).toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d==null?2:d});
const fmtQty=n=>{n=+n||0;return n>=1000?fmtNum(n,2):n>=1?n.toFixed(4).replace(/0+$/,'').replace(/\.$/,''):n.toFixed(8).replace(/0+$/,'').replace(/\.$/,'');};
const fmtTime=ts=>new Date(ts).toLocaleString(lang==='my'?'my-MM':'en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.remove('hidden');
 clearTimeout(toast._h);toast._h=setTimeout(()=>el.classList.add('hidden'),3400);}

// ---------- API layer (writes carry x-admin-password; demo trading falls back locally) ----------
function redact(o){if(!o||typeof o!=='object')return o;const c=JSON.parse(JSON.stringify(o));
 (function w(x){for(const k of Object.keys(x||{})){
  if(/pass|token|secret|api_?key|authorization/i.test(k))x[k]='[redacted]';
  else if(x[k]&&typeof x[k]==='object')w(x[k]);}})(c);return c;}
function logApi(entry){const logs=load('lbx_api_log',[]);logs.unshift(entry);
 save('lbx_api_log',logs.slice(0,60));renderApiLog();}
async function api(action,body){
 const isGet=!body;const url='/api/binance?action='+encodeURIComponent(action);
 const started=Date.now();let status=0,data=null,errMsg='';
 try{
  const res=await fetch(url,{method:isGet?'GET':'POST',
   headers:{'Content-Type':'application/json',...(state.adminPw?{'x-admin-password':state.adminPw}:{})},
   ...(isGet?{}:{body:JSON.stringify(body)})});
  status=res.status;const text=await res.text();
  try{data=text?JSON.parse(text):{};}catch(e){data={raw:text.slice(0,500)};}
  if(!res.ok||(data&&data.ok===false)){errMsg=(data&&(data.error||data.message))||('HTTP '+res.status);
   throw new Error(errMsg);}
  logApi({time:started,method:isGet?'GET':'POST',url,status,ms:Date.now()-started,
   request:redact(body||null),response:redact(data)});
  return data;
 }catch(e){
  logApi({time:started,method:isGet?'GET':'POST',url,status:status||'network',ms:Date.now()-started,
   request:redact(body||null),response:redact(data),error:String(e.message||e)});
  throw e;
 }
}
function renderApiLog(){const box=$('apiLogList');if(!box)return;const logs=load('lbx_api_log',[]);
 box.innerHTML=logs.length?logs.map(l=>'<div class="api-entry"><div class="api-meta"><span>'+esc(l.method)+'</span><span>'+esc(l.url)+'</span>'+
  '<span class="'+(l.error?'err':'ok')+'">'+esc(l.status)+(l.error?' · '+esc(l.error):'')+'</span>'+
  '<span class="muted">'+fmtTime(l.time)+' · '+esc(l.ms)+'ms</span></div>'+
  '<pre>'+esc(JSON.stringify({request:l.request,response:l.response},null,2).slice(0,4000))+'</pre></div>').join('')
 :'<p class="empty">—</p>';}

// ---------- site / theme / language ----------
function applySite(){const s=state.site;document.title=s.siteName+' — DEMO Crypto Exchange';
 $('siteName').textContent=s.siteName;
 $('logoText').textContent=(s.logoText&&s.logoText.indexOf(s.siteName)===-1)?s.logoText:'DEMO EXCHANGE';
 $('heroTitle').textContent=s.heroTitle;$('heroSubtitle').textContent=s.heroSubtitle;
 $('announcement').textContent=s.announcement||'';$('footerText').textContent=s.footerText||DEFAULT_SITE.footerText;
 const c=s.colors||{};const r=document.documentElement.style;
 if(c.accent)r.setProperty('--accent',c.accent);if(c.header)r.setProperty('--header',c.header);
 if(c.button)r.setProperty('--button',c.button);const bg=c.background||c.bg;if(bg)r.setProperty('--bg-dark',bg);
 $('heroSection').classList.toggle('hidden',s.sections.hero===false);
 document.querySelectorAll('[data-nav]').forEach(b=>{const v=b.dataset.nav;
  if(v!=='admin')b.classList.toggle('hidden',s.sections[v]===false||(v==='portfolio'&&s.sections.wallet===false));});
 save('lbx_site',s);}
function applyTheme(){const th=localStorage.getItem('lbx_theme')||'dark';
 document.documentElement.dataset.theme=th;$('themeToggle').textContent=th==='dark'?'☀️':'🌙';}
function applyLang(){document.documentElement.lang=lang==='my'?'my':'en';
 document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n);});
 document.querySelectorAll('[data-i18n-ph]').forEach(el=>{el.placeholder=t(el.dataset.i18nPh);});
 $('langToggle').textContent=lang==='en'?'EN / မြန်မာ':'မြန်မာ / EN';renderAll();}
function showView(v){state.view=v;
 document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id==='view-'+v));
 document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===v));
 if(v==='trade'){drawChart();renderBook();renderOrderForm();}
 if(v==='portfolio')renderPortfolio();
 if(EXTRAS_VIEWS.includes(v)){renderExtras();loadExtras();}
 window.scrollTo({top:0,behavior:'smooth'});}

// ---------- markets ----------
function normalizeMarket(m){const sym=String(m.symbol||((m.base||'')+(m.quote||'USDT'))).toUpperCase().replace('/','');
 const base=m.base||sym.replace(/USDT$/,'');const price=+m.price||+m.lastPrice||+m.last||0;
 return{symbol:sym,base,quote:m.quote||'USDT',name:m.name||base,price,
  change24h:+(m.change24h!=null?m.change24h:(m.priceChangePercent!=null?m.priceChangePercent:m.change))||0,
  high24h:+m.high24h||+m.highPrice||price,low24h:+m.low24h||+m.lowPrice||price,
  volume24h:+m.volume24h||+m.quoteVolume||+m.volume||0,sparkline:Array.isArray(m.sparkline)?m.sparkline:null,color:m.color||null};}
async function loadMarkets(quiet){
 try{const d=await api('markets');const rows=d.markets||d.data||d.tickers||(Array.isArray(d)?d:null);
  if(!rows||!rows.length)throw new Error('empty markets');
  state.markets=rows.map(normalizeMarket).filter(m=>m.price>0);state.marketsLive=true;state.marketsSource=d.source||'';
 }catch(e){if(!state.marketsLive)state.markets=state.markets.length?state.markets:seedMarkets();
  state.marketsLive=false;if(!quiet)console.info('markets fallback',e.message);}
 syncSymbolOptions();renderMarkets();renderTradeHead();renderWatchlist();renderPortfolio();
 checkAlerts();checkLimitOrders();
}
function sparkSvg(m){if(m.sparkline&&m.sparkline.length>2){const v=m.sparkline.map(Number).filter(x=>x>0);
 const mn=Math.min(...v),mx=Math.max(...v),rg=(mx-mn)||1;
 const pts=v.map((p,i)=>(i*90/(v.length-1)).toFixed(1)+','+(36-(p-mn)/rg*32).toFixed(1));
 return '<svg class="spark" width="90" height="40" viewBox="0 0 90 40"><polyline fill="none" stroke="'+
  (m.change24h>=0?'var(--green)':'var(--red)')+'" stroke-width="2" points="'+pts.join(' ')+'"/></svg>';}
 let seed=0;for(const ch of m.symbol)seed+=ch.charCodeAt(0);
 const pts=[];let v=50-(m.change24h*2);
 for(let i=0;i<16;i++){seed=(seed*1103515245+12345)%2147483648;v+=(seed%13)-6+(m.change24h/4);
  pts.push((i*6)+','+Math.max(4,Math.min(36,v)).toFixed(1));}
 const col=m.change24h>=0?'var(--green)':'var(--red)';
 return '<svg class="spark" width="90" height="40" viewBox="0 0 90 40"><polyline fill="none" stroke="'+col+'" stroke-width="2" points="'+pts.join(' ')+'"/></svg>';}
function coinCell(m){return '<div class="coin"><span class="coin-icon" style="background:'+(m.color||COIN_COLORS[m.base]||'#f0b90b')+'">'+
 esc(m.base.slice(0,1))+'</span><span>'+esc(m.base)+'<small>'+esc(m.name)+' / '+esc(m.quote)+'</small></span></div>';}
function renderMarkets(){const q=($('marketSearch').value||'').trim().toUpperCase();
 let rows=state.markets.filter(m=>!q||m.symbol.includes(q)||m.name.toUpperCase().includes(q));
 if(state.marketFilter==='watch')rows=rows.filter(m=>state.watchlist.includes(m.symbol));
 if(state.marketFilter==='gainers')rows=[...rows].sort((a,b)=>b.change24h-a.change24h).filter(m=>m.change24h>0);
 if(state.marketFilter==='losers')rows=[...rows].sort((a,b)=>a.change24h-b.change24h).filter(m=>m.change24h<0);
 $('marketsBody').innerHTML=rows.map(m=>{const on=state.watchlist.includes(m.symbol);
  const cls=m.change24h>=0?'up':'down';
  return '<tr><td><button type="button" class="star-btn'+(on?' on':'')+'" data-star="'+esc(m.symbol)+'" aria-label="watchlist">'+(on?'★':'☆')+'</button></td>'+
  '<td>'+coinCell(m)+'</td><td class="num"><strong>'+fmtPrice(m.price)+'</strong></td>'+
  '<td class="num '+cls+'">'+(m.change24h>=0?'+':'')+m.change24h.toFixed(2)+'%</td>'+
  '<td class="num">'+fmtPrice(m.high24h)+'</td><td class="num">'+fmtPrice(m.low24h)+'</td>'+
  '<td class="num">'+fmtNum(m.volume24h,0)+'</td><td>'+sparkSvg(m)+'</td>'+
  '<td><button type="button" class="trade-link" data-trade="'+esc(m.symbol)+'">'+t('trade')+' →</button></td></tr>';}).join('');
 $('marketsEmpty').classList.toggle('hidden',rows.length>0);
 $('marketsNote').textContent=(state.marketsLive?'● ':'○ ')+sourceLabel(state.marketsSource,state.marketsLive)+' · DEMO';
 $('statPairs').textContent=state.markets.length;
 $('statVolume').textContent='$'+fmtNum(state.markets.reduce((a,m)=>a+m.volume24h,0)/1e9,2)+'B';
 $('statSource').textContent=sourceLabel(state.marketsSource,state.marketsLive);
 document.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>toggleWatch(b.dataset.star));
 document.querySelectorAll('[data-trade]').forEach(b=>b.onclick=()=>{selectSymbol(b.dataset.trade);showView('trade');});}
function syncSymbolOptions(){const opts=state.markets.map(m=>'<option value="'+esc(m.symbol)+'">'+esc(m.base)+'/'+esc(m.quote)+'</option>').join('');
 for(const id of['symbolSelect','alertSymbol','futSymbol','botSymbol','optSymbol','marginSymbol','advGridSymbol','advDcaSymbol','btSymbol','fgSymbol','otcPair']){const el=$(id);const cur=el.value||state.symbol;el.innerHTML=opts;el.value=market(cur).symbol;}
 const assets=['USDT',...state.markets.map(m=>m.base)];
 const aopts=[...new Set(assets)].map(a=>'<option value="'+esc(a)+'">'+esc(a)+'</option>').join('');
 for(const id of['depositAsset','withdrawAsset','convFrom','convTo','loanCollateralAsset','loanBorrowAsset','payAsset','web3Asset','subTransferAsset']){const el=$(id);
  const cur=el.value||(id==='convTo'||id==='loanCollateralAsset'?'BTC':'USDT');el.innerHTML=aopts;
  el.value=assets.includes(cur)?cur:((id==='convTo'||id==='loanCollateralAsset')?'BTC':'USDT');}
 updateDemoAddress();}
function selectSymbol(sym){state.symbol=sym;localStorage.setItem('lbx_symbol',sym);
 $('symbolSelect').value=sym;$('alertSymbol').value=sym;
 renderTradeHead();renderOrderForm(true);loadKlines();loadBook();}

// ---------- klines + canvas chart ----------
function genKlines(m,interval){let seed=7;for(const ch of m.symbol+interval)seed=seed*31+ch.charCodeAt(0);
 const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 const step={'15m':900000,'1h':3600000,'4h':14400000,'1d':86400000}[interval]||3600000;
 const out=[];let close=m.price/(1+m.change24h/100);
 for(let i=79;i>=0;i--){const open=close;const drift=(m.change24h/100)/80;
  close=open*(1+drift+(rnd()-0.485)*0.012);
  const high=Math.max(open,close)*(1+rnd()*0.004),low=Math.min(open,close)*(1-rnd()*0.004);
  out.push({time:Date.now()-i*step,open,high,low,close,volume:200+rnd()*1800});}
 const k=m.price/out[out.length-1].close;
 out.forEach(c=>{c.open*=k;c.high*=k;c.low*=k;c.close*=k;});return out;}
function normalizeKline(k){const ms=v=>{v=+v||Date.now();return v<1e12?v*1000:v;};
 if(Array.isArray(k))return{time:ms(k[0]),open:+k[1],high:+k[2],low:+k[3],close:+k[4],volume:+k[5]||0};
 return{time:ms(k.time||k.openTime),open:+k.open,high:+k.high,low:+k.low,close:+k.close,volume:+k.volume||0};}
async function loadKlines(){const m=market();
 try{const d=await api('klines&symbol='+encodeURIComponent(state.symbol)+'&interval='+encodeURIComponent(state.interval));
  const rows=d.klines||d.candles||d.data||(Array.isArray(d)?d:null);
  if(!rows||!rows.length)throw new Error('empty klines');
  state.klines=rows.map(normalizeKline).filter(c=>c.close>0);state.klinesLive=true;state.klinesSource=d.source||'';
 }catch(e){state.klines=genKlines(m,state.interval);state.klinesLive=false;}
 updateSourceLabels();
 drawChart();}
let chartHover=-1;
function drawChart(){const cv=$('chartCanvas');if(!cv||!state.klines.length)return;
 const dpr=window.devicePixelRatio||1;const W=cv.clientWidth||800,H=380;
 cv.width=W*dpr;cv.height=H*dpr;cv.style.height=H+'px';
 const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
 const cs=getComputedStyle(document.documentElement);
 const col=n=>cs.getPropertyValue(n).trim();
 const data=state.klines,padR=74,padL=8,padT=12,volH=52,priceH=H-padT-volH-22;
 let hi=-Infinity,lo=Infinity,vmax=0;
 data.forEach(c=>{hi=Math.max(hi,c.high);lo=Math.min(lo,c.low);vmax=Math.max(vmax,c.volume);});
 const span=(hi-lo)||hi*0.01;hi+=span*0.06;lo-=span*0.06;
 const x=i=>padL+(W-padL-padR)*(i+0.5)/data.length;
 const y=p=>padT+priceH*(1-(p-lo)/(hi-lo));
 const bw=Math.max(2,(W-padL-padR)/data.length*0.62);
 ctx.font='11px sans-serif';
 for(let g=0;g<=4;g++){const p=lo+(hi-lo)*g/4,yy=y(p);
  ctx.strokeStyle=col('--border');ctx.beginPath();ctx.moveTo(padL,yy);ctx.lineTo(W-padR,yy);ctx.stroke();
  ctx.fillStyle=col('--muted');ctx.fillText(fmtPrice(p),W-padR+7,yy+4);}
 data.forEach((c,i)=>{const up=c.close>=c.open;ctx.strokeStyle=ctx.fillStyle=up?col('--green'):col('--red');
  ctx.beginPath();ctx.moveTo(x(i),y(c.high));ctx.lineTo(x(i),y(c.low));ctx.stroke();
  const top=y(Math.max(c.open,c.close)),hgt=Math.max(1,Math.abs(y(c.open)-y(c.close)));
  ctx.fillRect(x(i)-bw/2,top,bw,hgt);
  ctx.globalAlpha=0.45;const vh=volH*(c.volume/(vmax||1));
  ctx.fillRect(x(i)-bw/2,padT+priceH+8+(volH-vh),bw,vh);ctx.globalAlpha=1;});
 ctx.strokeStyle=col('--accent');ctx.lineWidth=1.6;ctx.beginPath();let started=false;
 data.forEach((c,i)=>{if(i<6)return;let s=0;for(let j=i-6;j<=i;j++)s+=data[j].close;
  const yy=y(s/7);if(!started){ctx.moveTo(x(i),yy);started=true;}else ctx.lineTo(x(i),yy);});
 ctx.stroke();ctx.lineWidth=1;
 const last=data[data.length-1];
 ctx.setLineDash([4,4]);ctx.strokeStyle=col('--accent');
 ctx.beginPath();ctx.moveTo(padL,y(last.close));ctx.lineTo(W-padR,y(last.close));ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle=col('--accent');ctx.fillRect(W-padR+2,y(last.close)-9,padR-4,18);
 ctx.fillStyle='#181a20';ctx.font='bold 11px sans-serif';ctx.fillText(fmtPrice(last.close),W-padR+7,y(last.close)+4);
 ctx.fillStyle=col('--muted');ctx.font='11px sans-serif';
 [0,Math.floor(data.length/2),data.length-1].forEach(i=>{
  ctx.fillText(new Date(data[i].time).toLocaleDateString(lang==='my'?'my-MM':'en-GB',{day:'2-digit',month:'short'}),x(i)-16,H-4);});
 if(chartHover>=0&&data[chartHover]){const c=data[chartHover];
  ctx.strokeStyle=col('--muted');ctx.setLineDash([3,3]);
  ctx.beginPath();ctx.moveTo(x(chartHover),padT);ctx.lineTo(x(chartHover),padT+priceH+volH);ctx.stroke();ctx.setLineDash([]);
  const tip=$('chartTip');tip.classList.remove('hidden');
  tip.textContent=new Date(c.time).toLocaleString()+'\nO '+fmtPrice(c.open)+'  H '+fmtPrice(c.high)+
   '\nL '+fmtPrice(c.low)+'  C '+fmtPrice(c.close)+'\nVol '+fmtNum(c.volume,0);
  tip.style.left=Math.min(W-190,Math.max(4,x(chartHover)+14))+'px';tip.style.top='14px';}
 else $('chartTip').classList.add('hidden');}

// ---------- order book + recent trades ----------
function genBook(m){const asks=[],bids=[];let seed=m.symbol.length*997+Math.floor(m.price);
 const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 for(let i=1;i<=14;i++){const ap=m.price*(1+i*0.00045),bp=m.price*(1-i*0.00045);
  asks.push([ap,(0.02+rnd()*2.4)*(1000/Math.max(m.price,1))*10]);
  bids.push([bp,(0.02+rnd()*2.4)*(1000/Math.max(m.price,1))*10]);}
 return{asks:asks.reverse(),bids};}
function normLevels(rows){return(rows||[]).map(r=>Array.isArray(r)?[+r[0],+r[1]]:[+r.price,+r.qty||+r.amount||+r.quantity])
 .filter(r=>r[0]>0&&r[1]>0);}
async function loadBook(){const m=market();let realRecent=null;
 try{const d=await api('orderbook&symbol='+encodeURIComponent(state.symbol));
  const b=d.orderbook||d.book||d;const asks=normLevels(b.asks),bids=normLevels(b.bids);
  if(!asks.length||!bids.length)throw new Error('empty book');
  state.book={asks:asks.slice(0,14).sort((a,b2)=>b2[0]-a[0]),bids:bids.slice(0,14).sort((a,b2)=>b2[0]-a[0])};
  state.bookSource=d.source||b.source||'';
  const trades=d.recentTrades||d.trades||d.recent||b.recentTrades||b.trades;
  if(Array.isArray(trades)&&trades.length){
   realRecent=trades.slice(0,14).map(tr=>({price:+(tr.price||tr.p)||0,
    amount:+(tr.amount||tr.qty||tr.q)||0,
    time:+(tr.time||tr.T)||Date.now(),
    side:tr.side||((tr.isBuyerMaker||tr.m)?'sell':'buy')})).filter(tr=>tr.price>0&&tr.amount>0);
   if(!realRecent.length)realRecent=null;}
 }catch(e){state.book=genBook(m);state.bookSource='';}
 state.recent=realRecent||Array.from({length:12},(_,i)=>{const up=Math.random()>0.48;
  return{price:m.price*(1+(Math.random()-0.5)*0.0016),amount:(Math.random()*1.8+0.01)*(100/Math.max(m.price,1))*10,
   time:Date.now()-i*47000,side:up?'buy':'sell'};});
 renderBook();}
function renderBook(){if(!state.book)state.book=genBook(market());const m=market();updateSourceLabels();
 const maxT=Math.max(...[...state.book.asks,...state.book.bids].map(r=>r[0]*r[1]),1);
 const row=r=>'<div class="book-row"><span class="depth" style="width:'+Math.round(r[0]*r[1]/maxT*100)+'%"></span>'+
  '<span>'+fmtPrice(r[0])+'</span><span>'+fmtQty(r[1])+'</span><span>'+fmtNum(r[0]*r[1],2)+'</span></div>';
 $('asksList').innerHTML=state.book.asks.map(row).join('');
 $('bidsList').innerHTML=state.book.bids.map(row).join('');
 $('bookMid').innerHTML=fmtPrice(m.price)+' <span class="'+(m.change24h>=0?'up':'down')+'">'+
  (m.change24h>=0?'↑':'↓')+' '+Math.abs(m.change24h).toFixed(2)+'%</span>';
 $('recentTrades').innerHTML=state.recent.map(r=>'<div class="mini-row"><span class="'+(r.side==='buy'?'up':'down')+'">'+
  fmtPrice(r.price)+'</span><span>'+fmtQty(r.amount)+' '+esc(m.base)+'</span><span class="muted">'+
  new Date(r.time).toLocaleTimeString()+'</span></div>').join('');}
function renderTradeHead(){const m=market();if(!m)return;
 $('chartTitle').textContent=m.base+'/'+m.quote;
 $('tradePrice').innerHTML=fmtPrice(m.price)+' <span class="'+(m.change24h>=0?'up':'down')+'" style="font-size:1rem">'+
  (m.change24h>=0?'+':'')+m.change24h.toFixed(2)+'%</span>';
 $('tradePriceUsd').textContent='≈ $'+fmtPrice(m.price)+' · DEMO';
 $('tChange').innerHTML='<span class="'+(m.change24h>=0?'up':'down')+'">'+m.change24h.toFixed(2)+'%</span>';
 $('tHigh').textContent=fmtPrice(m.high24h);$('tLow').textContent=fmtPrice(m.low24h);
 $('tVolume').textContent=fmtNum(m.volume24h,0);
 const on=state.watchlist.includes(m.symbol);
 $('tradeWatchBtn').textContent=on?'★':'☆';$('tradeWatchBtn').classList.toggle('on',on);}

// ---------- wallet / orders (API first, localStorage fallback, demo trading always allowed) ----------
const persistWallet=()=>save('lbx_wallet',state.wallet);
function adoptWallet(w){if(!w||typeof w!=='object')return false;
 if(Array.isArray(w.assets)){const next={};w.assets.forEach(a=>{next[a.asset]=+a.available||0;});
  state.wallet=next;persistWallet();return true;}
 const nums=Object.entries(w).filter(([,v])=>typeof v==='number');
 if(nums.length){nums.forEach(([k,v])=>{state.wallet[k]=v;});persistWallet();return true;}
 return false;}
const persistOrders=()=>save('lbx_orders',state.orders);
function walletValue(){return Object.entries(state.wallet).reduce((a,[asset,bal])=>a+bal*priceOf(asset),0);}
function renderOrderForm(resetPrice){const m=market();if(!m)return;
 $('buyTab').classList.toggle('active',state.side==='buy');
 $('sellTab').classList.toggle('active',state.side==='sell');
 document.querySelectorAll('#orderTypeRow .chip').forEach(c=>c.classList.toggle('active',c.dataset.otype===state.otype));
 $('limitPriceField').style.opacity=state.otype==='limit'?'1':'0.45';
 $('orderPrice').disabled=state.otype!=='limit';
 if(resetPrice||state.otype==='market'||!$('orderPrice').value)$('orderPrice').value=fmtPrice(m.price).replace(/,/g,'');
 $('amountAsset').textContent=m.base;
 const avail=state.side==='buy'?(state.wallet.USDT||0):(state.wallet[m.base]||0);
 $('availableBal').textContent=fmtQty(avail)+' '+(state.side==='buy'?'USDT':m.base);
 const amt=parseFloat($('orderAmount').value)||0,px=parseFloat($('orderPrice').value)||m.price;
 $('feeNote').textContent=t('fee')+' · '+(state.otype==='limit'?t('limitNote')+' ':'')+
  (amt>0?t('estReceive')+' '+(state.side==='buy'?fmtQty(amt*0.999)+' '+m.base:fmtNum(amt*px*0.999,2)+' USDT'):'');
 const btn=$('placeOrderBtn');btn.className='place-btn '+state.side;
 btn.textContent=(state.side==='buy'?t('buy'):t('sell'))+' '+m.base+' (DEMO)';
 renderOpenOrders();}
function syncOrderInputs(changed){const m=market();
 const px=state.otype==='limit'?(parseFloat($('orderPrice').value)||m.price):m.price;
 if(changed==='amount'){const amt=parseFloat($('orderAmount').value);
  $('orderTotal').value=isNaN(amt)?'':(amt*px).toFixed(2);}
 else{const tot=parseFloat($('orderTotal').value);
  $('orderAmount').value=isNaN(tot)||!px?'':String(+(tot/px).toFixed(8));}
 renderOrderForm();}
function applyFill(order){const m=state.markets.find(x=>x.symbol===order.symbol);const base=m?m.base:order.symbol.replace(/USDT$/,'');
 if(order.side==='buy'){state.wallet[base]=(state.wallet[base]||0)+order.amount*0.999;}
 else{state.wallet.USDT=(state.wallet.USDT||0)+order.total*0.999;}
 persistWallet();}
async function placeOrder(){const m=market();
 const price=state.otype==='limit'?parseFloat($('orderPrice').value):m.price;
 const amount=parseFloat($('orderAmount').value);
 if(!price||price<=0)return toast(t('enterPrice'));
 if(!amount||amount<=0)return toast(t('enterAmount'));
 const total=price*amount;
 if(state.side==='buy'&&total>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 if(state.side==='sell'&&amount>(state.wallet[m.base]||0)+1e-12)return toast(t('insufficient')+' ('+m.base+')');
 const crossed=state.otype==='market'||(state.side==='buy'?m.price<=price:m.price>=price);
 const order={id:'ord-'+Date.now().toString(36),time:Date.now(),symbol:m.symbol,side:state.side,
  type:state.otype,price,amount,total,status:crossed?'FILLED':'OPEN',source:'local'};
 // Reserve funds up front so open limit orders cannot double-spend the demo balance.
 if(state.side==='buy')state.wallet.USDT-=total;else state.wallet[m.base]-=amount;
 let source='local';
 try{const d=await api('placeOrder',{symbol:m.symbol,side:state.side,type:state.otype,price,amount,total,demo:true});
  source='api';if(d.order){order.apiId=d.order.code||d.order.id;
   if(d.order.status)order.status=String(d.order.status).toUpperCase();}
  if(!adoptWallet(d.wallet)&&crossed)applyFill(order);
 }catch(e){if(crossed)applyFill(order);} // API unavailable / unauthorised: demo trade executes locally.
 order.source=source;state.orders.unshift(order);persistWallet();persistOrders();
 toast((crossed?t('orderFilled'):t('orderPlaced'))+': '+state.side.toUpperCase()+' '+fmtQty(amount)+' '+m.base+' @ '+fmtPrice(price)+' ('+source+')');
 $('orderAmount').value='';$('orderTotal').value='';
 renderAll();}
function checkLimitOrders(){let changed=false;
 for(const o of state.orders){if(o.status!=='OPEN')continue;const m=market(o.symbol);if(!m)continue;
  if((o.side==='buy'&&m.price<=o.price)||(o.side==='sell'&&m.price>=o.price)){
   o.status='FILLED';o.filledAt=Date.now();applyFill(o);changed=true;
   toast(t('orderFilled')+': '+o.side.toUpperCase()+' '+fmtQty(o.amount)+' '+o.symbol);}}
 if(changed){persistOrders();renderAll();}}
async function cancelOrder(id){const o=state.orders.find(x=>x.id===id);if(!o||o.status!=='OPEN')return;
 const base=o.symbol.replace(/USDT$/,'');
 if(o.side==='buy')state.wallet.USDT=(state.wallet.USDT||0)+o.total;
 else state.wallet[base]=(state.wallet[base]||0)+o.amount;
 o.status='CANCELLED';persistWallet();persistOrders();
 try{const d=await api('cancelOrder',{id:o.apiId||id,symbol:o.symbol,demo:true});adoptWallet(d.wallet);}
 catch(e){/* local fallback already applied */}
 toast(t('cancelled'));renderAll();}
function orderRow(o, cancellable){const cls=o.side==='buy'?'up':'down';
 return '<div class="mini-row"><span><strong class="'+cls+'">'+esc(o.side.toUpperCase())+'</strong> '+
  esc(o.symbol)+' · '+esc(o.type)+'</span><span>'+fmtQty(o.amount)+' @ '+fmtPrice(o.price)+'</span>'+
  '<span class="muted">'+fmtTime(o.time)+'</span>'+
  (cancellable?'<button type="button" class="ghost-btn small-btn" data-cancel="'+esc(o.id)+'">'+t('cancel')+'</button>':'')+'</div>';}
function renderOpenOrders(){const open=state.orders.filter(o=>o.status==='OPEN');
 $('openOrders').innerHTML=open.length?open.map(o=>orderRow(o,true)).join(''):'<p class="muted small">'+t('noOpen')+'</p>';
 document.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>cancelOrder(b.dataset.cancel));}
function renderHistory(){const f=$('historyFilter').value;
 let rows=state.orders;
 if(f==='buy'||f==='sell')rows=rows.filter(o=>o.side===f);
 if(f==='open')rows=rows.filter(o=>o.status==='OPEN');
 $('historyBody').innerHTML=rows.map(o=>'<tr><td>'+fmtTime(o.time)+'</td><td><strong>'+esc(o.symbol)+'</strong></td>'+
  '<td class="'+(o.side==='buy'?'up':'down')+'"><strong>'+esc(o.side.toUpperCase())+'</strong></td><td>'+esc(o.type)+'</td>'+
  '<td class="num">'+fmtPrice(o.price)+'</td><td class="num">'+fmtQty(o.amount)+'</td><td class="num">'+fmtNum(o.total,2)+'</td>'+
  '<td>'+esc(t(o.status.toLowerCase())||o.status)+'</td><td>'+esc(o.source||'local')+'</td></tr>').join('');
 $('historyEmpty').classList.toggle('hidden',rows.length>0);}

// ---------- portfolio / deposit / withdraw ----------
function renderPortfolio(){const total=walletValue();
 $('portfolioValue').textContent=fmtNum(total,2)+' USDT';
 $('statBalance').textContent=fmtNum(total,2)+' USDT';
 const rows=Object.entries(state.wallet).filter(([,b])=>b>0)
  .map(([asset,bal])=>({asset,bal,price:priceOf(asset),value:bal*priceOf(asset)}))
  .sort((a,b)=>b.value-a.value);
 $('balancesBody').innerHTML=rows.map(r=>'<tr><td>'+coinCell({base:r.asset,name:r.asset,quote:'USDT'})+'</td>'+
  '<td class="num"><strong>'+fmtQty(r.bal)+'</strong></td><td class="num">'+fmtPrice(r.price)+'</td>'+
  '<td class="num">'+fmtNum(r.value,2)+'</td><td class="num">'+(total?(r.value/total*100).toFixed(1):'0')+'%</td>'+
  '<td>'+(r.asset!=='USDT'?'<button type="button" class="trade-link" data-trade="'+esc(r.asset)+'USDT">'+t('trade')+' →</button>':'')+'</td></tr>').join('');
 document.querySelectorAll('#balancesBody [data-trade]').forEach(b=>b.onclick=()=>{selectSymbol(b.dataset.trade);showView('trade');});
 const cv=$('allocCanvas'),ctx=cv.getContext('2d');ctx.clearRect(0,0,220,220);
 let start=-Math.PI/2;const palette=['#f0b90b','#f7931a','#627eea','#0ecb81','#9945ff','#f6465d','#25a4e9','#848e9c'];
 rows.forEach((r,i)=>{const frac=total?r.value/total:0;const end=start+frac*Math.PI*2;
  ctx.beginPath();ctx.moveTo(110,110);ctx.arc(110,110,100,start,end);ctx.closePath();
  ctx.fillStyle=COIN_COLORS[r.asset]||palette[i%palette.length];ctx.fill();start=end;});
 const cs=getComputedStyle(document.documentElement);
 ctx.beginPath();ctx.arc(110,110,58,0,Math.PI*2);ctx.fillStyle=cs.getPropertyValue('--surface').trim();ctx.fill();
 ctx.fillStyle=cs.getPropertyValue('--text').trim();ctx.font='bold 15px sans-serif';ctx.textAlign='center';
 ctx.fillText(fmtNum(total,0),110,106);ctx.font='11px sans-serif';
 ctx.fillStyle=cs.getPropertyValue('--muted').trim();ctx.fillText('USDT (DEMO)',110,124);ctx.textAlign='left';
 $('allocLegend').innerHTML=rows.map((r,i)=>'<div><i style="background:'+(COIN_COLORS[r.asset]||palette[i%palette.length])+'"></i>'+
  esc(r.asset)+' · '+fmtNum(r.value,2)+' USDT ('+(total?(r.value/total*100).toFixed(1):'0')+'%)</div>').join('');
 $('txList').innerHTML=state.txns.length?state.txns.map(tx=>'<div class="mini-row"><span><strong class="'+
  (tx.kind==='deposit'?'up':'down')+'">'+esc(tx.kind.toUpperCase())+'</strong> '+fmtQty(tx.amount)+' '+esc(tx.asset)+'</span>'+
  '<span class="muted">'+esc(tx.address||'')+'</span><span class="muted">'+fmtTime(tx.time)+' · '+esc(tx.source)+'</span></div>').join('')
  :'<p class="muted small">'+t('noTx')+'</p>';
 const wa=$('withdrawAsset').value||'USDT';
 $('withdrawAvail').textContent=t('available')+': '+fmtQty(state.wallet[wa]||0)+' '+wa;}
function updateDemoAddress(){const a=$('depositAsset').value||'USDT';
 $('demoAddress').textContent='DEMO-'+a+'-linn-'+a.toLowerCase()+'-paper-wallet-0001';}
async function walletTx(kind,asset,amount,address){
 const tx={id:'tx-'+Date.now().toString(36),time:Date.now(),kind,asset,amount,address:address||'',source:'local'};
 try{const d=await api(kind,{asset,amount,address,demo:true});tx.source='api';
  if(d.transaction)tx.apiId=d.transaction.id;
  if(!adoptWallet(d.wallet))state.wallet[asset]=(state.wallet[asset]||0)+(kind==='deposit'?amount:-amount);
 }catch(e){state.wallet[asset]=(state.wallet[asset]||0)+(kind==='deposit'?amount:-amount);}
 state.txns.unshift(tx);persistWallet();save('lbx_txns',state.txns);renderAll();return tx;}

// ---------- watchlist / alerts / news ----------
async function toggleWatch(sym){const on=state.watchlist.includes(sym);
 state.watchlist=on?state.watchlist.filter(s=>s!==sym):[...state.watchlist,sym];
 save('lbx_watchlist',state.watchlist);toast(on?t('watchRemoved'):t('watchAdded'));
 renderMarkets();renderWatchlist();renderTradeHead();
 try{await api('watchlist',{op:on?'remove':'add',symbol:sym,demo:true});}
 catch(e){/* kept in localStorage */}}
function renderWatchlist(){const rows=state.watchlist.map(s=>market(s)).filter(Boolean);
 $('watchlistGrid').innerHTML=rows.map(m=>'<div class="card">'+coinCell(m)+
  '<div class="card-price">'+fmtPrice(m.price)+' <small class="muted">USDT</small></div>'+
  '<p class="'+(m.change24h>=0?'up':'down')+'">'+(m.change24h>=0?'+':'')+m.change24h.toFixed(2)+'% (24h)</p>'+
  sparkSvg(m)+'<div class="inline-form"><button type="button" class="yellow-btn" data-trade="'+esc(m.symbol)+'">'+t('trade')+'</button>'+
  '<button type="button" class="ghost-btn" data-star="'+esc(m.symbol)+'">'+t('remove')+'</button></div></div>').join('');
 $('watchlistEmpty').classList.toggle('hidden',rows.length>0);
 document.querySelectorAll('#watchlistGrid [data-trade]').forEach(b=>b.onclick=()=>{selectSymbol(b.dataset.trade);showView('trade');});
 document.querySelectorAll('#watchlistGrid [data-star]').forEach(b=>b.onclick=()=>toggleWatch(b.dataset.star));}
function renderAlerts(){$('alertsList').innerHTML=state.alerts.length?state.alerts.map(a=>{const m=market(a.symbol);
 return '<div class="mini-row"><span><strong>'+esc(a.symbol)+'</strong> '+(a.condition==='above'?'≥':'≤')+' '+fmtPrice(a.price)+
  ' <span class="muted">('+fmtPrice(m?m.price:0)+')</span></span><span class="'+(a.status==='TRIGGERED'?'up':'muted')+'">'+
  esc(t(a.status.toLowerCase()))+'</span><button type="button" class="ghost-btn small-btn" data-del-alert="'+esc(a.id)+'" data-api-id="'+esc(a.apiId||'')+'">'+t('remove')+'</button></div>';}).join('')
 :'<p class="muted small">'+t('noAlerts')+'</p>';
 document.querySelectorAll('[data-del-alert]').forEach(b=>b.onclick=async()=>{
  state.alerts=state.alerts.filter(a=>a.id!==b.dataset.delAlert);save('lbx_alerts',state.alerts);renderAlerts();
  try{await api('alerts',{op:'delete',id:b.dataset.apiId||b.dataset.delAlert,demo:true});}catch(e){/* local only */}});}
function checkAlerts(){let changed=false;
 for(const a of state.alerts){if(a.status!=='ACTIVE')continue;const m=market(a.symbol);if(!m)continue;
  if((a.condition==='above'&&m.price>=a.price)||(a.condition==='below'&&m.price<=a.price)){
   a.status='TRIGGERED';a.triggeredAt=Date.now();changed=true;
   toast(t('alertHit')+': '+a.symbol+' '+fmtPrice(m.price)+' USDT');
   if(window.Notification&&Notification.permission==='granted')
    new Notification('Linn Binance DEMO',{body:a.symbol+' '+fmtPrice(m.price)+' USDT'});}}
 if(changed){save('lbx_alerts',state.alerts);renderAlerts();}}
async function loadNews(){
 try{const d=await api('news');const rows=d.news||d.articles||d.data||(Array.isArray(d)?d:null);
  if(!rows||!rows.length)throw new Error('empty news');
  state.news=rows.map(n=>({title:n.title||n.headline||'—',source:n.source||n.publisher||'API',
   summary:n.summary||n.description||'',url:n.url||n.link||'',time:n.time||n.publishedAt||n.published_at||''}));
 }catch(e){state.news=SEED_NEWS;}
 renderNews();}
function renderNews(){$('newsGrid').innerHTML=state.news.map(n=>'<article class="card news-card">'+
 '<span class="tag">DEMO NEWS</span><h3>'+esc(n.title)+'</h3><p class="muted small">'+esc(n.source)+
 (n.time?' · '+esc(String(n.time).slice(0,16).replace('T',' ')):'')+'</p><p>'+esc(n.summary)+'</p>'+
 (n.url?'<a href="'+esc(n.url)+'" target="_blank" rel="noopener noreferrer" style="color:var(--accent);font-weight:700">'+t('readMore')+' →</a>':'')+
 '</article>').join('');}
function renderAll(){renderMarkets();renderTradeHead();renderOrderForm();renderPortfolio();
 renderHistory();renderWatchlist();renderAlerts();renderNews();renderApiLog();
 renderBook();renderFearGreed();if(state.extras)renderExtras();updateSourceLabels();}

// ---------- extras: futures / earn / p2p / convert / nft / launchpad / copy / bots / referral (all DEMO) ----------
const EXTRAS_VIEWS=['futures','earn','p2p','convert','nft','launchpad','copy','bots','referral','options','margin','loans','pay','web3','academy','vip','apikeys','subaccounts','tax','advbots','futuresgrid','dual','sharkfin','mining','otc','giftcards','redpackets','square','announcements','toolsplus'];
function uid(p){return p+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function findBy(list,key){return (list||[]).find(x=>String(x.id)===String(key)||String(x.code)===String(key));}
function debit(asset,amt){if(amt>(state.wallet[asset]||0)+1e-9)return false;
 state.wallet[asset]=(state.wallet[asset]||0)-amt;return true;}
function credit(asset,amt){state.wallet[asset]=(state.wallet[asset]||0)+amt;}
function signed(n,d){return (n>=0?'+':'')+fmtNum(n,d==null?2:d);}
function statusLabel(s){s=String(s||'').toLowerCase();
 return (I18N[lang]&&I18N[lang][s])||I18N.en[s]||s.toUpperCase();}
function refLinkFor(code){try{return location.origin+location.pathname+'?ref='+encodeURIComponent(code);}
 catch(e){return 'DEMO-REF-'+code;}}
function sourceLabel(src,live){src=String(src||'').trim();
 if(/binance\.vision|data-api\.binance/i.test(src))return t('binanceMirror');
 if(/coingecko/i.test(src))return t('coinGeckoSource');
 if(src)return src;
 return t('seedPrices');}
function updateSourceLabels(){
 const cs=$('chartSource');if(cs)cs.textContent=(state.klinesLive?'● ':'○ ')+
  sourceLabel(state.klinesSource,state.klinesLive)+' · DEMO';
 const bs=$('bookSource');if(bs)bs.textContent=state.bookSource?
  '● '+t('orderBookSource')+': '+sourceLabel(state.bookSource,true):'';
 const ss=$('statSource');if(ss)ss.textContent=sourceLabel(state.marketsSource,state.marketsLive);}
function renderFearGreed(){const panel=$('fgPanel');if(!panel)return;
 const fg=state.fearGreed;const v=fg?+fg.value:NaN;
 if(!fg||isNaN(v)){panel.classList.add('hidden');return;}
 panel.classList.remove('hidden');
 const val=Math.max(0,Math.min(100,v));
 $('fgValue').textContent=Math.round(val);
 $('fgClass').textContent=fg.classification||'';
 const fill=$('fgFill');fill.style.width=val+'%';
 fill.style.background='hsl('+Math.round(val*1.2)+',85%,45%)';
 $('fgValue').style.color='hsl('+Math.round(val*1.2)+',85%,45%)';
 $('fgSource').textContent=(fg.source?String(fg.source):'')+
  (fg.timestamp?' · '+fmtTime(+fg.timestamp<1e12?+fg.timestamp*1000:+fg.timestamp):'');}
async function loadFearGreed(){
 try{const d=await api('fearGreed');const fg=d&&(d.fearGreed||d.data);
  if(fg&&fg.value!=null){state.fearGreed=fg;renderFearGreed();return;}}
 catch(e){/* hide widget, never fabricate */}
 state.fearGreed=null;renderFearGreed();}
function seedExtras(){const now=Date.now();
 return{
 futures:{positions:[{id:'fut-seed-1',code:'FUT-DEMO-1',symbol:'BTCUSDT',side:'long',leverage:10,margin:500,
   entryPrice:96500,markPrice:97420,quantity:+(5000/96500).toFixed(6),liquidationPrice:87875,
   unrealizedPnl:0,pnlPercent:0,status:'open',created_at:now-86400000}],stats:{}},
 earn:{products:[{asset:'USDT',apy:8.5,minAmount:10,termDays:0},{asset:'BTC',apy:3.2,minAmount:0.001,termDays:30},
   {asset:'ETH',apy:4.6,minAmount:0.01,termDays:30},{asset:'BNB',apy:6.1,minAmount:0.1,termDays:60}],
  positions:[{id:'earn-seed-1',code:'EARN-DEMO-1',asset:'USDT',amount:1000,apy:8.5,accruedReward:12.34,
   status:'active',started_at:now-86400000*14}]},
 p2p:{offers:[
   {id:'p2p-seed-1',code:'P2P-DEMO-1',merchant:'LinnTrader88 (DEMO)',side:'sell',asset:'USDT',price:4520,fiat:'MMK',
    minLimit:10000,maxLimit:5000000,available:2500,paymentMethods:['KBZPay','WavePay'],completionRate:98.6,status:'active'},
   {id:'p2p-seed-2',code:'P2P-DEMO-2',merchant:'YangonCrypto (DEMO)',side:'sell',asset:'USDT',price:4535,fiat:'MMK',
    minLimit:50000,maxLimit:10000000,available:5000,paymentMethods:['KBZPay','Bank transfer'],completionRate:99.2,status:'active'},
   {id:'p2p-seed-3',code:'P2P-DEMO-3',merchant:'MandalayCoins (DEMO)',side:'buy',asset:'USDT',price:4480,fiat:'MMK',
    minLimit:10000,maxLimit:3000000,available:1800,paymentMethods:['WavePay','AYA Pay'],completionRate:97.4,status:'active'},
   {id:'p2p-seed-4',code:'P2P-DEMO-4',merchant:'GoldenExchange (DEMO)',side:'buy',asset:'USDT',price:4465,fiat:'MMK',
    minLimit:20000,maxLimit:8000000,available:4200,paymentMethods:['Bank transfer'],completionRate:99.8,status:'active'}],
  orders:[]},
 convert:{history:[]},
 nfts:{listings:[
   {id:'nft-seed-1',code:'NFT-DEMO-1',name:'Golden Lion #7',collection:'Linn Legends',price:120,asset:'USDT',
    owner:'demo-seller',creator:'Linn Studio',emoji:'🦁',gradient:'linear-gradient(135deg,#f0b90b,#f6465d)',
    status:'listed',rarity:'Rare'},
   {id:'nft-seed-2',code:'NFT-DEMO-2',name:'Neon Pagoda #3',collection:'Myanmar Nights',price:85,asset:'USDT',
    owner:'demo-seller',creator:'Linn Studio',emoji:'🛕',gradient:'linear-gradient(135deg,#9945ff,#25a4e9)',
    status:'listed',rarity:'Epic'},
   {id:'nft-seed-3',code:'NFT-DEMO-3',name:'Diamond Whale #1',collection:'Deep Sea',price:450,asset:'USDT',
    owner:'demo-seller',creator:'WhaleWorks',emoji:'🐋',gradient:'linear-gradient(135deg,#0ecb81,#0033ad)',
    status:'listed',rarity:'Legendary'},
   {id:'nft-seed-4',code:'NFT-DEMO-4',name:'Cyber Tiger #12',collection:'Linn Legends',price:60,asset:'USDT',
    owner:'demo-seller',creator:'Linn Studio',emoji:'🐯',gradient:'linear-gradient(135deg,#f7931a,#e6007a)',
    status:'listed',rarity:'Common'}],
  owned:[{id:'nft-seed-5',code:'NFT-DEMO-5',name:'My First NFT',collection:'Linn Legends',price:40,asset:'USDT',
    owner:'You (DEMO)',creator:'Linn Studio',emoji:'🌟',gradient:'linear-gradient(135deg,#f0b90b,#0ecb81)',
    status:'owned',rarity:'Common'}]},
 launchpad:{projects:[
   {id:'lp-seed-1',code:'LP-DEMO-1',name:'Linn Chain',token:'LINN',price:0.05,hardCap:1000000,raised:640000,
    participants:4210,endsAt:now+86400000*6,status:'active',description:'[DEMO] Fictional Layer-1 for learning.'},
   {id:'lp-seed-2',code:'LP-DEMO-2',name:'Golden Pay',token:'GPAY',price:0.2,hardCap:500000,raised:480000,
    participants:2980,endsAt:now+86400000*2,status:'active',description:'[DEMO] Fictional payments token.'},
   {id:'lp-seed-3',code:'LP-DEMO-3',name:'Orbit AI',token:'ORBI',price:1.5,hardCap:2000000,raised:310000,
    participants:1120,endsAt:now+86400000*12,status:'active',description:'[DEMO] Fictional AI compute token.'}],
  subscriptions:[]},
 copy:{traders:[
   {id:'tr-seed-1',code:'TR-DEMO-1',name:'GoldenBull (DEMO)',roi30d:42.5,winRate:68,followers:12400,aum:850000,risk:'Medium',status:'active'},
   {id:'tr-seed-2',code:'TR-DEMO-2',name:'SteadyHands (DEMO)',roi30d:12.8,winRate:74,followers:8200,aum:1200000,risk:'Low',status:'active'},
   {id:'tr-seed-3',code:'TR-DEMO-3',name:'MoonHunter (DEMO)',roi30d:96.3,winRate:51,followers:21300,aum:640000,risk:'High',status:'active'},
   {id:'tr-seed-4',code:'TR-DEMO-4',name:'YangonQuant (DEMO)',roi30d:25.1,winRate:63,followers:5600,aum:430000,risk:'Medium',status:'active'}],
  follows:[]},
 bots:{bots:[{id:'bot-seed-1',code:'BOT-DEMO-1',type:'grid',symbol:'BTCUSDT',investment:1000,status:'running',
   params:{grids:20},profit:23.45,startPrice:96000,created_at:now-86400000*3}]},
 options:{chain:[],positions:[{id:'opt-seed-1',code:'OPT-DEMO-1',symbol:'BTCUSDT',underlying:'BTCUSDT',
   type:'call',strike:100000,expiry:now+86400000*14,expiryDays:14,premium:1850,quantity:0.1,
   status:'open',created_at:now-86400000}]},
 margin:{positions:[{id:'mgn-seed-1',code:'MGN-DEMO-1',symbol:'ETHUSDT',side:'long',leverage:3,
   margin:300,borrowed:600,interestRate:10,entryPrice:3350,markPrice:3418,
   quantity:+(900/3350).toFixed(6),liquidationPrice:2345,status:'open',created_at:now-86400000*2}]},
 loans:{loans:[{id:'loan-seed-1',code:'LOAN-DEMO-1',collateralAsset:'ETH',collateralAmount:1,
   borrowAsset:'USDT',borrowAmount:1500,outstanding:1500,apr:6.5,ltv:43.9,termDays:30,
   status:'active',created_at:now-86400000*3}]},
 pay:{card:{brand:'Linn Pay',holder:'LINN (DEMO)',last4:'4242',expiry:'12/28',frozen:false,
   dailyLimit:5000,onlineLimit:2000,currency:'USDT'},
  transactions:[{id:'pay-seed-1',code:'PAY-DEMO-1',merchant:'Linn Coffee (DEMO)',asset:'USDT',
    amount:6.5,note:'Demo latte',status:'completed',created_at:now-86400000},
   {id:'pay-seed-2',code:'PAY-DEMO-2',merchant:'Demo Books',asset:'USDT',amount:24,
    note:'Demo ebook',status:'completed',created_at:now-86400000*2}]},
 web3:{addresses:[
   {network:'BNB Smart Chain (DEMO)',asset:'BNB',address:'DEMO-0x7a9f3c1e5b8d2046f1a9c3e5b7d902468ace1357'},
   {network:'Ethereum (DEMO)',asset:'ETH',address:'DEMO-0x1b3d5f7a9c2e4a6b8d0f2a4c6e8b0d2f4a6c8e0b'},
   {network:'Solana (DEMO)',asset:'SOL',address:'DEMO-SoL7a9f3c1e5b8d2046f1a9c3e5b7d902468ace'},
   {network:'Bitcoin (DEMO)',asset:'BTC',address:'DEMO-bc1q7a9f3c1e5b8d2046f1a9c3e5b7d902468ace'}],
  dapps:[
   {name:'DemoSwap',category:'DEX (DEMO)',emoji:'🔀',description:'[DEMO] Fictional swap app for learning.'},
   {name:'DemoLend',category:'Lending (DEMO)',emoji:'🏦',description:'[DEMO] Fictional lending app.'},
   {name:'DemoNFT Market',category:'NFT (DEMO)',emoji:'🖼️',description:'[DEMO] Fictional NFT marketplace.'},
   {name:'DemoBridge',category:'Bridge (DEMO)',emoji:'🌉',description:'[DEMO] Fictional cross-chain bridge.'}],
  transactions:[{id:'w3-seed-1',code:'W3-DEMO-1',type:'receive',asset:'USDT',amount:50,
    from:'Demo faucet',hash:'DEMO-0xseedreceive0001',status:'completed',created_at:now-86400000}]},
 academy:{points:10,totalRewards:5,completedLessons:['ACAD-DEMO-1'],lessons:[
   {id:'acad-seed-1',code:'ACAD-DEMO-1',title:'What is a blockchain?',titleMy:'Blockchain ဆိုတာ ဘာလဲ?',
    level:'Beginner',levelMy:'အစပြုသူ',minutes:5,reward:5,points:10,completed:true,
    description:'[DEMO] Blocks, chains and why records are hard to change.',
    descriptionMy:'[DEMO] Block များ၊ chain နှင့် မှတ်တမ်း ပြင်ရန် ခက်ခဲရခြင်း။',
    quiz:{question:'What links each new block to the previous one?',
     questionMy:'Block အသစ်ကို အရင် block နှင့် ဘာက ချိတ်ဆက်သလဲ?',
     options:['A password','The previous block hash','An email','A bank'],
     optionsMy:['စကားဝှက်','အရင် block ၏ hash','Email','ဘဏ်'],correctIndex:1}},
   {id:'acad-seed-2',code:'ACAD-DEMO-2',title:'Spot vs futures trading',titleMy:'Spot နှင့် futures ကွာခြားချက်',
    level:'Beginner',levelMy:'အစပြုသူ',minutes:7,reward:8,points:15,completed:false,
    description:'[DEMO] Owning the coin versus trading a contract with leverage.',
    descriptionMy:'[DEMO] Coin ပိုင်ဆိုင်ခြင်းနှင့် leverage contract အရောင်းအဝယ် ကွာခြားချက်။',
    quiz:{question:'What does leverage do in futures?',
     questionMy:'Futures မှာ leverage က ဘာလုပ်သလဲ?',
     options:['Removes all risk','Amplifies gains and losses','Guarantees profit','Stops price moves'],
     optionsMy:['အန္တရာယ် အားလုံး ဖယ်ရှား','အမြတ်နှင့် အရှုံးကို ကြီးစေသည်','အမြတ် အာမခံ','ဈေးရွေ့မှု ရပ်စေသည်'],
     correctIndex:1}},
   {id:'acad-seed-3',code:'ACAD-DEMO-3',title:'Options basics: calls and puts',titleMy:'Options အခြေခံ: call နှင့် put',
    level:'Intermediate',levelMy:'အလယ်အလတ်',minutes:9,reward:12,points:20,completed:false,
    description:'[DEMO] Premium, strike, expiry and max loss explained simply.',
    descriptionMy:'[DEMO] Premium၊ strike၊ သက်တမ်းနှင့် အများဆုံး အရှုံးကို ရှင်းပြထားပါသည်။',
    quiz:{question:'A call option gains intrinsic value when spot is…',
     questionMy:'Call option သည် spot ဈေး ဘယ်အချိန်မှာ intrinsic value ရသလဲ?',
     options:['Below the strike','Above the strike','Exactly zero','Never'],
     optionsMy:['Strike အောက်','Strike အထက်','သုည အတိအကျ','ဘယ်တော့မှ မရ'],correctIndex:1}},
   {id:'acad-seed-4',code:'ACAD-DEMO-4',title:'Wallet safety and API keys',titleMy:'ပိုက်ဆံအိတ် လုံခြုံရေးနှင့် API key',
    level:'Beginner',levelMy:'အစပြုသူ',minutes:6,reward:8,points:15,completed:false,
    description:'[DEMO] Keep secrets secret, use read-only keys where possible.',
    descriptionMy:'[DEMO] Secret များကို လျှို့ဝှက်ထားပါ၊ ဖြစ်နိုင်ရင် read-only key သုံးပါ။',
    quiz:{question:'What should you do with an API secret?',
     questionMy:'API secret ကို ဘာလုပ်သင့်သလဲ?',
     options:['Post it publicly','Share it in chat','Keep it private','Email it to strangers'],
     optionsMy:['အများမြင် တင်ရန်','Chat မှာ မျှဝေရန်','လျှို့ဝှက် ထားရန်','မသိသူထံ email ပို့ရန်'],
     correctIndex:2}}]},
 vip:{tier:2,volume30d:85000,points:1250,feeDiscount:15,tiers:[
   {tier:0,name:'Regular',volumeRequired:0,makerFee:0.1,takerFee:0.1,feeDiscount:0,benefits:'[DEMO] Standard fees'},
   {tier:1,name:'VIP 1',volumeRequired:10000,makerFee:0.09,takerFee:0.1,feeDiscount:10,benefits:'[DEMO] Lower maker fee'},
   {tier:2,name:'VIP 2',volumeRequired:50000,makerFee:0.08,takerFee:0.09,feeDiscount:15,benefits:'[DEMO] Lower fees, priority demo support'},
   {tier:3,name:'VIP 3',volumeRequired:250000,makerFee:0.06,takerFee:0.08,feeDiscount:25,benefits:'[DEMO] Lower fees, higher demo limits'},
   {tier:4,name:'VIP 4',volumeRequired:1000000,makerFee:0.04,takerFee:0.06,feeDiscount:40,benefits:'[DEMO] Best demo fees'}]},
 apiKeys:{keys:[{id:'key-seed-1',code:'KEY-DEMO-1',name:'My dashboard (DEMO)',
   key:'lbx_demo_seedkey00004242',permissions:['read'],status:'active',
   created_at:now-86400000*7,lastUsed:now-86400000}]},
 subAccounts:{accounts:[
   {id:'sub-seed-1',code:'SUB-DEMO-1',name:'Trading Bot 1',email:'bot1@example.com',
    balances:{USDT:500},balanceUsdt:500,status:'active',created_at:now-86400000*4},
   {id:'sub-seed-2',code:'SUB-DEMO-2',name:'Savings',email:'savings@example.com',
    balances:{USDT:1200,ETH:0.5},balanceUsdt:1200,status:'active',created_at:now-86400000*2}]},
 tax:{year:2026,summary:{taxYear:2026,totalProceeds:0,totalCost:9705,realizedGain:0,totalFees:9.71},
  records:[
   {time:now-86400000*2,symbol:'BTCUSDT',side:'buy',amount:0.05,price:95100,proceeds:0,costBasis:4755,gain:0,fee:4.76},
   {time:now-86400000,symbol:'ETHUSDT',side:'buy',amount:1.5,price:3300,proceeds:0,costBasis:4950,gain:0,fee:4.95}]},
  advBots:{bots:[
    {id:'adv-seed-1',code:'ADV-DEMO-1',type:'grid',symbol:'BTCUSDT',lowerPrice:90000,upperPrice:105000,
     grids:25,investment:1500,profit:18.2,status:'running',startPrice:96000,created_at:now-86400000*2},
    {id:'adv-seed-2',code:'ADV-DEMO-2',type:'dca',symbol:'ETHUSDT',amount:50,intervalHours:24,
     investment:500,profit:6.4,status:'running',startPrice:3350,created_at:now-86400000}],backtest:null},
  futuresGrid:{bots:[{id:'fg-seed-1',code:'FG-DEMO-1',symbol:'BTCUSDT',direction:'long',leverage:5,
    lowerPrice:92000,upperPrice:104000,grids:20,investment:800,profit:11.75,status:'running',
    startPrice:96000,created_at:now-86400000*2}]},
  dual:{products:[
    {id:'dual-p1',code:'DUAL-DEMO-1',asset:'BTC',targetPrice:105000,apr:18.5,termDays:7,
     settlementDate:now+86400000*7,minAmount:100,status:'active'},
    {id:'dual-p2',code:'DUAL-DEMO-2',asset:'ETH',targetPrice:3800,apr:15.2,termDays:14,
     settlementDate:now+86400000*14,minAmount:50,status:'active'},
    {id:'dual-p3',code:'DUAL-DEMO-3',asset:'BNB',targetPrice:780,apr:12.8,termDays:7,
     settlementDate:now+86400000*7,minAmount:50,status:'active'}],
   subscriptions:[{id:'dual-seed-1',code:'DUALS-DEMO-1',productId:'dual-p1',asset:'BTC',
    targetPrice:105000,apr:18.5,amount:300,termDays:7,settlementDate:now+86400000*5,
    status:'active',created_at:now-86400000*2}]},
  sharkFin:{products:[
    {id:'shark-p1',code:'SHARK-DEMO-1',asset:'BTC',lowerPrice:90000,upperPrice:105000,
     aprLow:2.1,aprHigh:16.8,termDays:14,settlementDate:now+86400000*14,minAmount:100,status:'active'},
    {id:'shark-p2',code:'SHARK-DEMO-2',asset:'ETH',lowerPrice:3000,upperPrice:3900,
     aprLow:1.8,aprHigh:14.5,termDays:21,settlementDate:now+86400000*21,minAmount:50,status:'active'}],
   subscriptions:[]},
  mining:{workers:[
    {id:'mine-seed-1',code:'MINE-DEMO-1',name:'rig-01 (DEMO)',coin:'BTC',hashrate:110,unit:'TH/s',status:'online',created_at:now-86400000*9},
    {id:'mine-seed-2',code:'MINE-DEMO-2',name:'rig-02 (DEMO)',coin:'BTC',hashrate:95,unit:'TH/s',status:'online',created_at:now-86400000*6}],
   pool:{name:'Linn Pool (DEMO)',hashrate:205,unit:'TH/s',workersOnline:2,feePercent:1.5,coin:'BTC'},
   earnings:{unpaid:12.4,total:48.2,asset:'USDT'}},
  otc:{quotes:[{id:'otc-seed-1',code:'OTC-DEMO-1',symbol:'BTCUSDT',side:'buy',amount:0.05,
    quotePrice:97510,spreadPercent:0.09,total:4875.5,status:'quoted',
    expiresAt:now+3600000,created_at:now-600000}],orders:[]},
  giftCards:{cards:[{id:'gift-seed-1',code:'DEMO-GIFT-SEED25',amount:25,theme:'gold',
    asset:'USDT',status:'active',created_at:now-86400000}]},
  redPackets:{packets:[{id:'red-seed-1',code:'RED-DEMO-1',total:100,count:10,claimedCount:3,
    claimedAmount:28.5,message:'Good luck! (DEMO)',status:'active',claimedByMe:false,
    created_at:now-3600000}]},
  square:{posts:[
    {id:'sq-seed-1',code:'SQ-DEMO-1',author:'GoldenBull',text:'[DEMO] BTC grid bots love sideways markets. Range first, leverage last.',
     likes:42,likedByMe:false,created_at:now-3600000*3},
    {id:'sq-seed-2',code:'SQ-DEMO-2',author:'SteadyHands',text:'[DEMO] DCA small and often beats timing the top. Paper-trade it here first.',
     likes:27,likedByMe:false,created_at:now-3600000*7},
    {id:'sq-seed-3',code:'SQ-DEMO-3',author:'YangonQuant',text:'[DEMO] Backtested a 25-grid BTC range today — drawdown matters more than return.',
     likes:15,likedByMe:false,created_at:now-86400000}],
   following:['GoldenBull']},
  announcements:{items:[
    {id:'ann-seed-1',code:'ANN-DEMO-1',category:'listing',title:'[DEMO] New demo pairs listed',
     body:'Fictional listing notice for this demo exchange. No real assets are listed.',read:false,created_at:now-3600000*2},
    {id:'ann-seed-2',code:'ANN-DEMO-2',category:'maintenance',title:'[DEMO] Scheduled demo maintenance',
     body:'Fictional maintenance window. Demo balances are unaffected.',read:false,created_at:now-86400000},
    {id:'ann-seed-3',code:'ANN-DEMO-3',category:'promotion',title:'[DEMO] Paper-trading challenge',
     body:'Fictional promotion: practise with demo USDT, win nothing real.',read:false,created_at:now-86400000*2},
    {id:'ann-seed-4',code:'ANN-DEMO-4',category:'system',title:'[DEMO] Welcome to Linn Binance',
     body:'This is a fictional exchange for learning. No real money, no real crypto.',read:true,created_at:now-86400000*4}],
   unread:3},
 airdrops:{items:[
   {id:'air-seed-1',code:'AIR-DEMO-1',name:'DEMO Welcome Airdrop',asset:'USDT',rewardAmount:25,
    task:'Open the demo exchange (done)',description:'Fictional airdrop: claim 25 demo USDT.',status:'available',endsAt:now+86400000*14},
   {id:'air-seed-2',code:'AIR-DEMO-2',name:'DEMO Learn & Earn Bonus',asset:'BNB',rewardAmount:0.05,
    task:'Finish one Academy lesson (demo)',description:'Fictional airdrop: claim 0.05 demo BNB.',status:'available',endsAt:now+86400000*21},
   {id:'air-seed-3',code:'AIR-DEMO-3',name:'DEMO Early Tester Reward',asset:'ETH',rewardAmount:0.02,
    task:'Already claimed in this demo seed',description:'Fictional airdrop shown as claimed.',status:'claimed',endsAt:now+86400000*30}]},
 support:{tickets:[
   {id:'sup-seed-1',code:'SUP-DEMO-1',category:'account',subject:'DEMO: How do I reset my demo wallet?',
    message:'Fictional support ticket.',status:'answered',
    reply:'DEMO support reply: use Admin > Reset demo seed data. Fictional funds only.',created_at:now-86400000*2}]},
 addressBook:{addresses:[
   {id:'addr-seed-1',code:'ADDR-DEMO-1',label:'My demo wallet',asset:'USDT',network:'DEMO',
    address:'DEMO-0x7a9f3c1e5b8d2046f1a9c3e5b7d902468ace1357',status:'whitelisted',created_at:now-86400000*4}]},
 marketOverview:null,allocation:null,
 tradeJournal:{entries:[{id:'jrn-seed-1',code:'JRN-DEMO-1',symbol:'BTCUSDT',side:'long',setup:'Breakout retest (demo)',thesis:'DEMO journal entry.',emotion:'calm',rating:4,pnlUsdt:125.5,status:'closed',lesson:'DEMO lesson.',created_at:now-86400000*2}]},
 algoOrders:{orders:[{id:'algo-seed-1',code:'ALGO-DEMO-1',symbol:'ETHUSDT',asset:'ETH',side:'buy',algoType:'twap',totalUsdt:1000,slices:5,executedSlices:0,intervalMins:60,executedUsdt:0,executedQty:0,avgPrice:null,status:'active',nextRunAt:now-3600000,due:true}]},screener:null,correlation:null,
 dcaPlans:{plans:[{id:'dca-seed-1',code:'DCA-DEMO-1',asset:'BTC',symbol:'BTCUSDT',amountUsdt:100,frequency:'weekly',status:'active',nextRunAt:now-3600000,runs:2,totalInvested:200,totalAcquired:0.002,avgPrice:100000,due:true}]},
 referral:{code:'LINN-DEMO',link:refLinkFor('LINN-DEMO'),
  stats:{totalReferrals:1,totalBonusUsdt:10,commissionRate:20},
  referrals:[{id:'ref-seed-1',name:'Aung (demo)',status:'joined',bonus:10,joined_at:now-86400000*5}]}};}
function normalizeExtras(x){const s=seedExtras();if(!x||typeof x!=='object')return s;
 const sec=(k,arrs)=>{const v=(x[k]&&typeof x[k]==='object')?x[k]:s[k];
  if(Array.isArray(v)){const o={...s[k]};o[arrs[0]]=v;return o;}
  const o={...s[k],...v};arrs.forEach(a=>{if(!Array.isArray(o[a]))o[a]=s[k][a]||[];});return o;};
 const out={futures:sec('futures',['positions']),earn:sec('earn',['products','positions']),
  p2p:sec('p2p',['offers','orders']),convert:sec('convert',['history']),nfts:sec('nfts',['listings','owned']),
  launchpad:sec('launchpad',['projects','subscriptions']),copy:sec('copy',['traders','follows']),
  bots:sec('bots',['bots']),referral:sec('referral',['referrals']),
  options:sec('options',['chain','positions']),margin:sec('margin',['positions']),
  loans:sec('loans',['loans']),pay:sec('pay',['transactions']),
  web3:sec('web3',['addresses','dapps','transactions']),academy:sec('academy',['lessons','completedLessons']),
  vip:sec('vip',['tiers']),apiKeys:sec('apiKeys',['keys']),
  subAccounts:sec('subAccounts',['accounts']),tax:sec('tax',['records']),
   advBots:sec('advBots',['bots']),futuresGrid:sec('futuresGrid',['bots']),
   dual:sec('dual',['products','subscriptions']),sharkFin:sec('sharkFin',['products','subscriptions']),
   mining:sec('mining',['workers']),otc:sec('otc',['quotes','orders']),
   giftCards:sec('giftCards',['cards']),redPackets:sec('redPackets',['packets']),
   square:sec('square',['posts','following']),announcements:sec('announcements',['items']),
   airdrops:sec('airdrops',['items']),support:sec('support',['tickets']),
   addressBook:sec('addressBook',['addresses']),tradeJournal:sec('tradeJournal',['entries']),dcaPlans:sec('dcaPlans',['plans']),algoOrders:sec('algoOrders',['orders']),
   screener:(x.screener&&typeof x.screener==='object')?x.screener:null,correlation:(x.correlation&&typeof x.correlation==='object')?x.correlation:null,
   allocation:(x.allocation&&typeof x.allocation==='object')?x.allocation:null,marketOverview:(x.marketOverview&&typeof x.marketOverview==='object')?x.marketOverview:null};
 if(!out.referral.stats||typeof out.referral.stats!=='object')out.referral.stats=s.referral.stats;
 if(!out.futures.stats||typeof out.futures.stats!=='object')out.futures.stats={};
 // Tolerate backend shapes: bare arrays, alternate list names, nested card/summary.
 if(Array.isArray(x.apiKeys))out.apiKeys={keys:x.apiKeys};
 if(Array.isArray(x.subAccounts))out.subAccounts={accounts:x.subAccounts};
 if(Array.isArray(x.tax))out.tax={records:x.tax};
 if(Array.isArray(x.loans))out.loans={loans:x.loans};
 if(Array.isArray(x.options))out.options={chain:[],positions:x.options};
 if(Array.isArray(x.margin))out.margin={positions:x.margin};
 if(!Array.isArray(out.loans.loans)&&Array.isArray(out.loans.positions))out.loans.loans=out.loans.positions;
 if(!Array.isArray(out.web3.dapps)&&Array.isArray(out.web3.dApps))out.web3.dapps=out.web3.dApps;
 if(!Array.isArray(out.tax.records)){
  const alt=out.tax.trades||out.tax.events||out.tax.rows;
  out.tax.records=Array.isArray(alt)?alt:s.tax.records;}
 out.pay.card={...s.pay.card,...((x.pay&&x.pay.card)||{})};
 out.tax.summary={...s.tax.summary,...((x.tax&&x.tax.summary)||{})};
 if(x.tax&&!x.tax.summary)out.tax.summary={};
 if(!Array.isArray(out.vip.tiers)||!out.vip.tiers.length)out.vip.tiers=s.vip.tiers;
 if(out.academy.points==null)out.academy.points=s.academy.points;
 if(out.academy.totalRewards==null)out.academy.totalRewards=s.academy.totalRewards;

 // Tolerate alternate shapes for the newest extras (array or object, alt list names).
 const altArr=(o,primary,names,seedArr)=>{ // seed-filled primary yields to a backend alt name
  if(Array.isArray(o[primary])&&o[primary].length&&o[primary]!==seedArr)return;
  for(const n of names){if(Array.isArray(o[n])){o[primary]=o[n];return;}}};
 altArr(out.advBots,'bots',['list','items'],s.advBots.bots);
 altArr(out.futuresGrid,'bots',['grids','positions','list','items'],s.futuresGrid.bots);
 altArr(out.dual,'products',['items','list'],s.dual.products);
 altArr(out.dual,'subscriptions',['positions','subs','mySubscriptions'],s.dual.subscriptions);
 altArr(out.sharkFin,'products',['items','list'],s.sharkFin.products);
 altArr(out.sharkFin,'subscriptions',['positions','subs','mySubscriptions'],s.sharkFin.subscriptions);
 altArr(out.mining,'workers',['miners','list','items'],s.mining.workers);
 altArr(out.otc,'quotes',['list','items'],s.otc.quotes);
 altArr(out.otc,'orders',['trades','history'],s.otc.orders);
 if(out.otc.quote&&typeof out.otc.quote==='object'&&(!out.otc.quotes.length||out.otc.quotes===s.otc.quotes))out.otc.quotes=[out.otc.quote];
 altArr(out.giftCards,'cards',['list','items','myCards'],s.giftCards.cards);
 altArr(out.redPackets,'packets',['list','items'],s.redPackets.packets);
 altArr(out.square,'posts',['feed','list','items'],s.square.posts);
 altArr(out.square,'following',['follows','followed'],s.square.following);
 out.square.following=(out.square.following||[]).map(f=>typeof f==='string'?f:(f&&(f.author||f.name||f.username))||'').filter(Boolean);
 altArr(out.announcements,'items',['list','announcements','notices'],s.announcements.items);
 altArr(out.airdrops,'items',['airdrops','list'],s.airdrops.items);
 altArr(out.support,'tickets',['items','list'],s.support.tickets);
 altArr(out.addressBook,'addresses',['items','list'],s.addressBook.addresses);
 if(!out.dual.products.length)out.dual.products=s.dual.products;
 if(!out.sharkFin.products.length)out.sharkFin.products=s.sharkFin.products;
 out.mining.pool={...s.mining.pool,...((x.mining&&x.mining.pool)||{})};
 if(typeof out.mining.earnings==='number')out.mining.earnings={unpaid:out.mining.earnings,total:out.mining.earnings,asset:'USDT'};
 if(!out.mining.earnings||typeof out.mining.earnings!=='object')out.mining.earnings={...s.mining.earnings};
 if(out.mining.earnings.unpaid==null)out.mining.earnings.unpaid=+out.mining.earnings.pending||0;
 if(out.mining.earnings.total==null)out.mining.earnings.total=+out.mining.earnings.totalEarned||out.mining.earnings.unpaid||0;
 out.announcements.items.forEach(a=>{if(a&&a.read==null&&a.isRead!=null)a.read=!!a.isRead;});
 out.announcements.unread=out.announcements.items.some(a=>a&&'read' in a)
  ?out.announcements.items.filter(a=>a&&!a.read).length:(+out.announcements.unread||0);
 // API secrets are shown once and must never be persisted to localStorage.
 out.apiKeys.keys=(out.apiKeys.keys||[]).map(k=>{
  if(!k||typeof k!=='object')return k;
  const c={...k};delete c.secret;delete c.apiSecret;delete c.secretKey;return c;});
 return out;}
const persistExtras=()=>save('lbx_extras',state.extras);
async function loadExtras(){
 try{const d=await api('extras');
  if(d&&d.extras){state.extras=normalizeExtras(d.extras);state.extrasLive=true;persistExtras();
   if(d.wallet)adoptWallet(d.wallet);
   if(d.fearGreed){state.fearGreed=d.fearGreed;renderFearGreed();}
   renderExtras();renderPortfolio();return true;}}
 catch(e){/* local demo extras below */}
 state.extrasLive=false;
 if(!state.extras)state.extras=normalizeExtras(load('lbx_extras',null));
 renderExtras();return false;}
async function extrasWrite(action,body,localFn,msg){
 try{const d=await api(action,body);state.lastExtrasResponse=d;
  if(d&&(d.secret||d.apiSecret||(d.apiKey&&d.apiKey.secret)||(d.data&&d.data.secret)))
   state.lastApiSecret=d.secret||d.apiSecret||(d.apiKey&&d.apiKey.secret)||(d.data&&d.data.secret);
  if(d&&d.extras){state.extras=normalizeExtras(d.extras);state.extrasLive=true;persistExtras();}
  else await loadExtras();
  if(d&&d.wallet)adoptWallet(d.wallet);
  if(d&&d.fearGreed){state.fearGreed=d.fearGreed;renderFearGreed();}
  toast(msg);
 }catch(e){state.extrasLive=false;
  if(localFn()===false){renderExtras();return false;}
  persistExtras();persistWallet();toast(msg+' · local DEMO');}
 renderAll();return true;}
function renderExtras(){if(!state.extras)return;
 renderFutures();renderEarn();renderP2p();renderConvert();renderNfts();
 renderLaunchpad();renderCopy();renderBots();renderReferral();
 renderOptions();renderMargin();renderLoans();renderPay();renderWeb3();
 renderAcademy();renderVip();renderApiKeys();renderSubAccounts();renderTax();
 renderAdvBots();renderFuturesGrid();renderDual();renderSharkFin();renderMining();
 renderOtc();renderGiftCards();renderRedPackets();renderSquare();renderAnnouncements();renderToolsPlus();}

// ----- futures -----
function futMark(p){const m=state.markets.find(x=>x.symbol===p.symbol);
 return m?m.price:(+p.markPrice||+p.entryPrice||0);}
function futPnl(p){const mark=futMark(p);
 const qty=+p.quantity||((+p.margin*+p.leverage)/Math.max(+p.entryPrice,1e-12));
 const pnl=p.side==='short'?qty*((+p.entryPrice)-mark):qty*(mark-(+p.entryPrice));
 return{mark,qty,pnl,pct:p.margin?pnl/p.margin*100:0};}
function liqPrice(entry,lev,side){return side==='short'?entry*(1+0.9/lev):entry*(1-0.9/lev);}
function updateFuturesPreview(){if(!$('futPreview'))return;
 const m=market($('futSymbol').value||state.symbol);const lev=+$('futLeverage').value||1;
 const margin=parseFloat($('futMargin').value)||0;
 $('futLevVal').textContent=lev+'x';
 $('futAvail').textContent=t('available')+': '+fmtNum(state.wallet.USDT||0,2)+' USDT';
 const qty=m.price?margin*lev/m.price:0;
 $('futPreview').innerHTML=
  '<div class="mini-row"><span>'+t('markPrice')+'</span><strong>'+fmtPrice(m.price)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('estQuantity')+'</span><strong>'+fmtQty(qty)+' '+esc(m.base)+'</strong></div>'+
  '<div class="mini-row"><span>'+t('estLiquidation')+'</span><strong>'+
   fmtPrice(liqPrice(m.price,lev,state.futSide))+' USDT</strong></div>';}
function renderFuturesPositions(){if(!$('futPositionsBody'))return;
 const rows=state.extras.futures.positions||[];
 $('futPositionsBody').innerHTML=rows.map(p=>{const r=futPnl(p);
  const open=String(p.status).toLowerCase()==='open';
  const pnl=open?r.pnl:(+p.realizedPnl||0);const pct=p.margin?pnl/p.margin*100:0;
  return '<tr><td><strong>'+esc(p.symbol)+'</strong><br><small class="muted">'+esc(p.code||p.id||'')+'</small></td>'+
  '<td class="'+(p.side==='short'?'down':'up')+'"><strong>'+esc(String(p.side||'').toUpperCase())+
  ' '+esc(p.leverage)+'x</strong></td>'+
  '<td class="num">'+fmtPrice(p.entryPrice)+'</td><td class="num">'+fmtPrice(r.mark)+'</td>'+
  '<td class="num">'+fmtQty(r.qty)+'</td><td class="num">'+fmtNum(p.margin,2)+'</td>'+
  '<td class="num">'+fmtPrice(p.liquidationPrice||liqPrice(+p.entryPrice,+p.leverage||1,p.side))+'</td>'+
  '<td class="num '+(pnl>=0?'up':'down')+'"><strong>'+signed(pnl)+' USDT</strong><br><small>'+
   signed(pct)+'%</small></td><td>'+esc(statusLabel(p.status))+'</td>'+
  '<td>'+(open?'<button type="button" class="ghost-btn small-btn" data-close-pos="'+
   esc(p.code||p.id)+'">'+t('closePosition')+'</button>':'')+'</td></tr>';}).join('');
 $('futEmpty').classList.toggle('hidden',rows.length>0);
 document.querySelectorAll('[data-close-pos]').forEach(b=>b.onclick=()=>closePosition(b.dataset.closePos));}
function renderFutures(){if(!$('futPositionsBody'))return;
 $('futLongTab').classList.toggle('active',state.futSide==='long');
 $('futShortTab').classList.toggle('active',state.futSide==='short');
 const open=(state.extras.futures.positions||[]).filter(p=>String(p.status).toLowerCase()==='open');
 const totMargin=open.reduce((a,p)=>a+(+p.margin||0),0);
 const totPnl=open.reduce((a,p)=>a+futPnl(p).pnl,0);
 $('futStats').innerHTML=
  '<div class="stat"><span>'+t('openPositionsCount')+'</span><strong>'+open.length+'</strong></div>'+
  '<div class="stat"><span>'+t('totalMargin')+'</span><strong>'+fmtNum(totMargin,2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('totalPnl')+'</span><strong class="'+(totPnl>=0?'up':'down')+'">'+
   signed(totPnl)+' USDT</strong></div>';
 updateFuturesPreview();renderFuturesPositions();}
async function openPosition(){const symbol=$('futSymbol').value||state.symbol;
 const leverage=Math.max(1,Math.min(50,+$('futLeverage').value||1));
 const margin=parseFloat($('futMargin').value);
 if(!margin||margin<=0)return toast(t('enterAmount'));
 if(margin>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 const m=market(symbol);
 await extrasWrite('openPosition',{symbol,side:state.futSide,leverage,margin,demo:true},()=>{
  if(!debit('USDT',margin))return false;
  state.extras.futures.positions.unshift({id:uid('fut'),code:'FUT-'+Date.now().toString(36).toUpperCase(),
   symbol,side:state.futSide,leverage,margin,entryPrice:m.price,markPrice:m.price,
   quantity:margin*leverage/m.price,liquidationPrice:liqPrice(m.price,leverage,state.futSide),
   unrealizedPnl:0,pnlPercent:0,status:'open',created_at:Date.now()});return true;},
  t('positionOpened'));}
async function closePosition(key){const p=findBy(state.extras.futures.positions,key);if(!p)return;
 await extrasWrite('closePosition',{id:p.id,code:p.code,demo:true},()=>{
  const r=futPnl(p);credit('USDT',Math.max(0,(+p.margin||0)+r.pnl));
  p.status='closed';p.realizedPnl=r.pnl;p.markPrice=r.mark;return true;},t('positionClosed'));}

// ----- earn -----
function effectiveAccrued(p){let a=+p.accruedReward||0;
 if(p._local&&p.started_at)a+=(+p.amount||0)*(+p.apy||0)/100*
  (Date.now()-p.started_at)/(365*86400000);
 return a;}
function renderEarn(){if(!$('earnProducts'))return;
 const products=state.extras.earn.products||[];
 $('earnProducts').innerHTML=products.map(pr=>
  '<div class="card">'+coinCell({base:pr.asset,name:pr.asset,quote:'USDT'})+
  '<div class="card-price up">'+fmtNum(pr.apy,2)+'% <small class="muted">'+t('apy')+'</small></div>'+
  '<p class="muted small">'+t('termDays')+': '+(+pr.termDays?esc(pr.termDays):t('flexible'))+
  ' · '+t('minAmount')+': '+fmtQty(pr.minAmount)+' '+esc(pr.asset)+'</p>'+
  '<button type="button" class="yellow-btn" data-stake-asset="'+esc(pr.asset)+'">'+t('stake')+'</button></div>').join('');
 const sel=$('stakeAsset');const cur=sel.value;
 sel.innerHTML=products.map(pr=>'<option value="'+esc(pr.asset)+'">'+esc(pr.asset)+'</option>').join('');
 if(products.some(pr=>pr.asset===cur))sel.value=cur;
 $('stakeAvail').textContent=t('available')+': '+fmtQty(state.wallet[sel.value]||0)+' '+sel.value;
 document.querySelectorAll('[data-stake-asset]').forEach(b=>b.onclick=()=>{
  sel.value=b.dataset.stakeAsset;renderEarn();$('stakeAmount').focus();});
 const rows=state.extras.earn.positions||[];
 $('earnPositions').innerHTML=rows.length?rows.map(p=>{
  const active=String(p.status).toLowerCase()==='active';
  return '<div class="mini-row"><span><strong>'+fmtQty(p.amount)+' '+esc(p.asset)+'</strong> · '+
   fmtNum(p.apy,2)+'% '+t('apy')+'<br><small class="muted">'+esc(p.code||p.id||'')+' · '+
   esc(statusLabel(p.status))+'</small></span>'+
   '<span>'+t('accruedReward')+': <strong class="up">'+fmtQty(effectiveAccrued(p))+' '+esc(p.asset)+'</strong></span>'+
   (active?'<span class="inline-form"><button type="button" class="ghost-btn small-btn" data-claim-earn="'+
    esc(p.code||p.id)+'">'+t('claim')+'</button>'+
    '<button type="button" class="ghost-btn small-btn" data-unstake="'+esc(p.code||p.id)+'">'+
    t('unstake')+'</button></span>':'')+'</div>';}).join('')
  :'<p class="muted small">'+t('noStakes')+'</p>';
 document.querySelectorAll('[data-claim-earn]').forEach(b=>b.onclick=()=>claimEarn(b.dataset.claimEarn));
 document.querySelectorAll('[data-unstake]').forEach(b=>b.onclick=()=>unstake(b.dataset.unstake));}
async function stake(){const asset=$('stakeAsset').value;
 const amount=parseFloat($('stakeAmount').value);
 const product=(state.extras.earn.products||[]).find(pr=>pr.asset===asset)||{};
 if(!amount||amount<=0)return toast(t('enterAmount'));
 if(product.minAmount&&amount<product.minAmount)
  return toast(t('minAmount')+': '+fmtQty(product.minAmount)+' '+asset);
 if(amount>(state.wallet[asset]||0)+1e-12)return toast(t('insufficient')+' ('+asset+')');
 const ok=await extrasWrite('stake',{asset,amount,demo:true},()=>{
  if(!debit(asset,amount))return false;
  state.extras.earn.positions.unshift({id:uid('earn'),code:'EARN-'+Date.now().toString(36).toUpperCase(),
   asset,amount,apy:+product.apy||0,accruedReward:0,status:'active',started_at:Date.now(),_local:true});
  return true;},t('staked'));
 if(ok)$('stakeAmount').value='';}
async function claimEarn(key){const p=findBy(state.extras.earn.positions,key);if(!p)return;
 if(effectiveAccrued(p)<=0)return toast(t('noReward'));
 await extrasWrite('claimEarn',{id:p.id,code:p.code,demo:true},()=>{
  credit(p.asset,effectiveAccrued(p));p.accruedReward=0;p.started_at=Date.now();return true;},
  t('rewardClaimed'));}
async function unstake(key){const p=findBy(state.extras.earn.positions,key);if(!p)return;
 await extrasWrite('unstake',{id:p.id,code:p.code,demo:true},()=>{
  credit(p.asset,(+p.amount||0)+effectiveAccrued(p));p.accruedReward=0;p.status='completed';return true;},
  t('unstaked'));}

// ----- p2p -----
function renderP2p(){if(!$('p2pOffersBody'))return;
 const offers=(state.extras.p2p.offers||[]).filter(o=>String(o.status||'active').toLowerCase()==='active');
 $('p2pOffersBody').innerHTML=offers.map(o=>{
  const userBuy=o.side==='sell';
  const pays=Array.isArray(o.paymentMethods)?o.paymentMethods.join(', '):String(o.paymentMethods||'');
  return '<tr><td><strong>'+esc(o.merchant)+'</strong><br><small class="muted">'+esc(o.code||o.id||'')+'</small></td>'+
  '<td class="'+(userBuy?'up':'down')+'"><strong>'+t(userBuy?'youBuy':'youSell')+'</strong></td>'+
  '<td class="num"><strong>'+fmtNum(o.price,2)+'</strong> '+esc(o.fiat||'MMK')+'</td>'+
  '<td class="num">'+fmtNum(o.minLimit,0)+' – '+fmtNum(o.maxLimit,0)+'</td>'+
  '<td class="num">'+fmtQty(o.available)+' USDT</td><td>'+esc(pays)+'</td>'+
  '<td class="num">'+fmtNum(o.completionRate,1)+'%</td>'+
  '<td><input class="inline-input" type="number" min="0" step="any" placeholder="100" aria-label="USDT"></td>'+
  '<td><button type="button" class="'+(userBuy?'yellow-btn':'ghost-btn')+' small-btn" data-p2p-place="'+
   esc(o.code||o.id)+'">'+t(userBuy?'buy':'sell')+' USDT</button></td></tr>';}).join('');
 document.querySelectorAll('[data-p2p-place]').forEach(b=>b.onclick=()=>{
  const input=b.closest('tr').querySelector('input');
  placeP2POrder(b.dataset.p2pPlace,parseFloat(input.value));});
 const orders=state.extras.p2p.orders||[];
 $('p2pOrders').innerHTML=orders.length?orders.map(o=>{
  const pending=String(o.status).toLowerCase()==='pending';
  return '<div class="mini-row"><span><strong class="'+(o.side==='buy'?'up':'down')+'">'+
   esc(String(o.side||'').toUpperCase())+'</strong> '+fmtQty(o.amount)+' USDT @ '+fmtNum(o.price,2)+
   ' '+esc(o.fiat||'MMK')+'<br><small class="muted">'+esc(o.merchant||'')+' · '+esc(o.code||o.id||'')+
   '</small></span><span>'+fmtNum(o.totalFiat,0)+' '+esc(o.fiat||'MMK')+'</span>'+
   '<span>'+esc(statusLabel(o.status))+'</span>'+
   (pending?'<span class="inline-form"><button type="button" class="yellow-btn small-btn" data-p2p-complete="'+
    esc(o.code||o.id)+'">'+t('completeOrder')+'</button>'+
    '<button type="button" class="ghost-btn small-btn" data-p2p-cancel="'+esc(o.code||o.id)+'">'+
    t('cancel')+'</button></span>':'')+'</div>';}).join('')
  :'<p class="muted small">'+t('noP2pOrders')+'</p>';
 document.querySelectorAll('[data-p2p-complete]').forEach(b=>b.onclick=()=>completeP2POrder(b.dataset.p2pComplete));
 document.querySelectorAll('[data-p2p-cancel]').forEach(b=>b.onclick=()=>cancelP2POrder(b.dataset.p2pCancel));}
async function placeP2POrder(key,amount){const o=findBy(state.extras.p2p.offers,key);if(!o)return;
 if(!amount||amount<=0)return toast(t('enterAmount'));
 const totalFiat=amount*(+o.price||0);
 if((o.minLimit&&totalFiat<o.minLimit)||(o.maxLimit&&totalFiat>o.maxLimit))
  return toast(t('outsideLimits')+': '+fmtNum(o.minLimit,0)+' – '+fmtNum(o.maxLimit,0)+' '+esc(o.fiat||'MMK'));
 if(amount>(+o.available||0)+1e-9)return toast(t('insufficient')+' (offer)');
 const userSide=o.side==='sell'?'buy':'sell';
 if(userSide==='sell'&&amount>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 await extrasWrite('placeP2POrder',{offerId:o.id,offerCode:o.code,amount,demo:true},()=>{
  o.available=(+o.available||0)-amount;
  state.extras.p2p.orders.unshift({id:uid('p2po'),code:'P2PO-'+Date.now().toString(36).toUpperCase(),
   offerCode:o.code||o.id,merchant:o.merchant,side:userSide,amount,price:+o.price,totalFiat,
   fiat:o.fiat||'MMK',status:'pending',created_at:Date.now()});return true;},t('p2pOrderPlaced'));}
async function completeP2POrder(key){const o=findBy(state.extras.p2p.orders,key);if(!o)return;
 if(o.side==='sell'&&(+o.amount||0)>(state.wallet.USDT||0)+1e-9)
  return toast(t('insufficient')+' (USDT)');
 await extrasWrite('completeP2POrder',{id:o.id,code:o.code,demo:true},()=>{
  if(o.side==='buy')credit('USDT',+o.amount||0);
  else if(!debit('USDT',+o.amount||0))return false;
  o.status='completed';return true;},t('p2pCompleted'));}
async function cancelP2POrder(key){const o=findBy(state.extras.p2p.orders,key);if(!o)return;
 await extrasWrite('cancelP2POrder',{id:o.id,code:o.code,demo:true},()=>{
  const offer=findBy(state.extras.p2p.offers,o.offerCode);
  if(offer)offer.available=(+offer.available||0)+(+o.amount||0);
  o.status='cancelled';return true;},t('p2pCancelled'));}
async function createP2POffer(){const side=$('p2pOfferSide').value;
 const price=parseFloat($('p2pOfferPrice').value),minLimit=parseFloat($('p2pOfferMin').value);
 const maxLimit=parseFloat($('p2pOfferMax').value),available=parseFloat($('p2pOfferAvailable').value);
 const paymentMethods=$('p2pOfferPay').value.split(',').map(s=>s.trim()).filter(Boolean);
 if(!price||price<=0)return toast(t('enterPrice'));
 if(!available||available<=0)return toast(t('enterAmount'));
 if(minLimit&&maxLimit&&minLimit>maxLimit)return toast(t('outsideLimits'));
 await extrasWrite('createP2POffer',{side,price,minLimit:minLimit||0,maxLimit:maxLimit||0,
  available,paymentMethods,demo:true},()=>{
  state.extras.p2p.offers.unshift({id:uid('p2p'),code:'P2P-'+Date.now().toString(36).toUpperCase(),
   merchant:'You (DEMO)',side,asset:'USDT',price,fiat:'MMK',minLimit:minLimit||0,maxLimit:maxLimit||0,
   available,paymentMethods,completionRate:100,status:'active'});return true;},t('offerCreated'));}

// ----- convert -----
function localQuote(){const from=$('convFrom').value,to=$('convTo').value;
 const amount=parseFloat($('convAmount').value)||0;
 if(!from||!to||from===to||amount<=0)return null;
 const pf=priceOf(from),pt=priceOf(to);if(!pf||!pt)return null;
 const rate=pf/pt;
 return{fromAsset:from,toAsset:to,fromAmount:amount,toAmount:amount*rate*0.999,
  rate,feeUsdt:amount*pf*0.001};}
function renderQuote(q,src){const box=$('convQuote');if(!box)return;
 $('convFromBal').textContent=t('available')+': '+fmtQty(state.wallet[$('convFrom').value]||0)+
  ' '+$('convFrom').value;
 if(!q){box.innerHTML='<p class="muted small">'+t('quote')+': —</p>';return;}
 box.innerHTML='<div class="mini-row"><span>'+t('estReceive')+'</span><strong>'+
  fmtQty(q.toAmount)+' '+esc(q.toAsset)+'</strong></div>'+
  '<div class="mini-row"><span>'+t('rate')+'</span><span>1 '+esc(q.fromAsset)+' = '+
  fmtQty(q.rate)+' '+esc(q.toAsset)+'</span></div>'+
  '<div class="mini-row"><span>'+t('feeUsdt')+'</span><span>'+fmtNum(q.feeUsdt,4)+
  ' USDT'+(src?' · '+esc(src):'')+'</span></div>';}
let quoteTimer=null;
function updateConvertQuote(useApi){renderQuote(localQuote(),'local DEMO');
 if(!useApi)return;clearTimeout(quoteTimer);
 quoteTimer=setTimeout(async()=>{const q=localQuote();if(!q)return;
  try{const d=await api('convertQuote&fromAsset='+encodeURIComponent(q.fromAsset)+
   '&toAsset='+encodeURIComponent(q.toAsset)+'&amount='+encodeURIComponent(q.fromAmount));
   if(d&&d.quote)renderQuote(d.quote,'API');}
  catch(e){/* local quote already shown */}},600);}
function renderConvert(){if(!$('convHistory'))return;
 const rows=state.extras.convert.history||[];
 $('convHistory').innerHTML=rows.length?rows.map(c=>
  '<div class="mini-row"><span><strong>'+fmtQty(c.fromAmount)+' '+esc(c.fromAsset)+' → '+
  fmtQty(c.toAmount)+' '+esc(c.toAsset)+'</strong><br><small class="muted">'+esc(c.code||c.id||'')+
  '</small></span><span class="muted">'+t('feeUsdt')+': '+fmtNum(c.feeUsdt,4)+'</span>'+
  '<span class="muted">'+(c.created_at?fmtTime(c.created_at):'')+'</span></div>').join('')
  :'<p class="muted small">'+t('noConversions')+'</p>';
 renderQuote(localQuote(),'local DEMO');}
async function doConvert(){const fromAsset=$('convFrom').value,toAsset=$('convTo').value;
 const amount=parseFloat($('convAmount').value);
 if(fromAsset===toAsset)return toast(t('sameAsset'));
 if(!amount||amount<=0)return toast(t('enterAmount'));
 if(amount>(state.wallet[fromAsset]||0)+1e-12)return toast(t('insufficient')+' ('+fromAsset+')');
 const q=localQuote();if(!q)return toast(t('enterPrice'));
 const ok=await extrasWrite('convert',{fromAsset,toAsset,amount,demo:true},()=>{
  if(!debit(fromAsset,amount))return false;
  credit(toAsset,q.toAmount);
  state.extras.convert.history.unshift({id:uid('conv'),code:'CONV-'+Date.now().toString(36).toUpperCase(),
   fromAsset,toAsset,fromAmount:amount,toAmount:q.toAmount,rate:q.rate,feeUsdt:q.feeUsdt,
   created_at:Date.now()});return true;},t('converted'));
 if(ok)$('convAmount').value='';}

// ----- nft -----
function nftCard(n,owned){return '<div class="card nft-card">'+
 '<div class="nft-art" style="background:'+esc(n.gradient||'linear-gradient(135deg,#f0b90b,#2b3139)')+'">'+
 esc(n.emoji||'🖼️')+'</div><h3>'+esc(n.name)+'</h3>'+
 '<p class="muted small">'+esc(n.collection||'')+' · <span class="tag">'+esc(n.rarity||'')+'</span> '+
 '<span class="tag">'+esc(statusLabel(n.status))+'</span></p>'+
 '<div class="card-price">'+fmtNum(n.price,2)+' <small class="muted">'+esc(n.asset||'USDT')+'</small></div>'+
 (owned?'<label class="field"><span>'+t('sellPrice')+'</span>'+
  '<input class="inline-input wide-input" type="number" min="0" step="any" placeholder="'+
  esc(n.price||'')+'"></label>'+
  '<button type="button" class="yellow-btn wide" data-sell-nft="'+esc(n.code||n.id)+'">'+
  t('listForSale')+'</button>'
 :'<button type="button" class="yellow-btn wide" data-buy-nft="'+esc(n.code||n.id)+'">'+
  t('buy')+' (DEMO)</button>')+'</div>';}
function renderNfts(){if(!$('nftGrid'))return;
 const listings=state.extras.nfts.listings||[],owned=state.extras.nfts.owned||[];
 $('nftGrid').innerHTML=listings.length?listings.map(n=>nftCard(n,false)).join('')
  :'<p class="empty">'+t('noNfts')+'</p>';
 $('myNftGrid').innerHTML=owned.length?owned.map(n=>nftCard(n,true)).join('')
  :'<p class="empty">'+t('noNfts')+'</p>';
 document.querySelectorAll('[data-buy-nft]').forEach(b=>b.onclick=()=>buyNft(b.dataset.buyNft));
 document.querySelectorAll('[data-sell-nft]').forEach(b=>b.onclick=()=>{
  const input=b.closest('.card').querySelector('input');
  sellNft(b.dataset.sellNft,parseFloat(input.value));});}
async function buyNft(key){const n=findBy(state.extras.nfts.listings,key);if(!n)return;
 const price=+n.price||0;
 if(price>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 await extrasWrite('buyNft',{id:n.id,code:n.code,demo:true},()=>{
  if(!debit('USDT',price))return false;
  state.extras.nfts.listings=state.extras.nfts.listings.filter(x=>x!==n);
  n.status='owned';n.owner='You (DEMO)';state.extras.nfts.owned.unshift(n);return true;},t('nftBought'));}
async function sellNft(key,price){const n=findBy(state.extras.nfts.owned,key);if(!n)return;
 if(!price||price<=0)return toast(t('enterPrice'));
 await extrasWrite('sellNft',{id:n.id,code:n.code,price,demo:true},()=>{
  state.extras.nfts.owned=state.extras.nfts.owned.filter(x=>x!==n);
  n.price=price;n.status='listed';state.extras.nfts.listings.unshift(n);return true;},t('nftListed'));}
async function mintNft(){const name=$('mintName').value.trim();
 const collection=$('mintCollection').value.trim()||'Linn Legends';
 const price=parseFloat($('mintPrice').value)||0;
 const emoji=$('mintEmoji').value.trim()||'🖼️';
 if(!name)return toast(t('nftName'));
 const grads=['linear-gradient(135deg,#f0b90b,#f6465d)','linear-gradient(135deg,#9945ff,#25a4e9)',
  'linear-gradient(135deg,#0ecb81,#f0b90b)','linear-gradient(135deg,#f7931a,#e6007a)'];
 const ok=await extrasWrite('mintNft',{name,collection,price,emoji,demo:true},()=>{
  state.extras.nfts.owned.unshift({id:uid('nft'),code:'NFT-'+Date.now().toString(36).toUpperCase(),
   name,collection,price,asset:'USDT',owner:'You (DEMO)',creator:'You (DEMO)',emoji,
   gradient:grads[name.length%grads.length],status:'owned',rarity:'Common'});return true;},t('nftMinted'));
 if(ok){$('mintName').value='';$('mintPrice').value='';}}

// ----- launchpad -----
function renderLaunchpad(){if(!$('launchGrid'))return;
 const projects=state.extras.launchpad.projects||[];
 $('launchGrid').innerHTML=projects.map(pr=>{
  const pct=pr.hardCap?Math.min(100,(+pr.raised||0)/pr.hardCap*100):0;
  return '<div class="card"><span class="tag">DEMO</span><h3>'+esc(pr.name)+' ('+esc(pr.token)+')</h3>'+
  '<p class="muted small">'+esc(pr.description||'')+'</p>'+
  '<div class="card-price">'+fmtPrice(pr.price)+' <small class="muted">USDT</small></div>'+
  '<div class="progress"><div class="progress-fill" style="width:'+pct.toFixed(1)+'%"></div></div>'+
  '<p class="muted small">'+t('raised')+': '+fmtNum(pr.raised,0)+' / '+fmtNum(pr.hardCap,0)+
  ' USDT ('+pct.toFixed(1)+'%)<br>'+t('participants')+': '+fmtNum(pr.participants,0)+' · '+
  t('endsAt')+': '+(pr.endsAt?fmtTime(pr.endsAt):'—')+'</p>'+
  '<label class="field"><span>'+t('amount')+' (USDT)</span>'+
  '<input class="inline-input wide-input" type="number" min="0" step="any" placeholder="100"></label>'+
  '<button type="button" class="yellow-btn wide" data-subscribe="'+esc(pr.code||pr.id)+'">'+
  t('subscribe')+'</button></div>';}).join('');
 document.querySelectorAll('[data-subscribe]').forEach(b=>b.onclick=()=>{
  const input=b.closest('.card').querySelector('input');
  subscribeLaunchpad(b.dataset.subscribe,parseFloat(input.value));});
 const subs=state.extras.launchpad.subscriptions||[];
 $('launchSubs').innerHTML=subs.length?subs.map(s=>
  '<div class="mini-row"><span><strong>'+esc(s.token||'')+'</strong> · '+fmtNum(s.amountUsdt,2)+
  ' USDT<br><small class="muted">'+esc(s.code||s.id||'')+' · '+esc(statusLabel(s.status))+'</small></span>'+
  '<span>'+fmtQty(s.tokens)+' '+t('tokens')+'</span>'+
  '<span class="muted">'+(s.created_at?fmtTime(s.created_at):'')+'</span></div>').join('')
  :'<p class="muted small">'+t('noSubscriptions')+'</p>';}
async function subscribeLaunchpad(key,amount){const pr=findBy(state.extras.launchpad.projects,key);
 if(!pr)return;
 if(!amount||amount<=0)return toast(t('enterAmount'));
 if(amount>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 await extrasWrite('subscribeLaunchpad',{projectId:pr.id,projectCode:pr.code,amount,demo:true},()=>{
  if(!debit('USDT',amount))return false;
  pr.raised=(+pr.raised||0)+amount;pr.participants=(+pr.participants||0)+1;
  state.extras.launchpad.subscriptions.unshift({id:uid('sub'),
   code:'SUB-'+Date.now().toString(36).toUpperCase(),projectCode:pr.code||pr.id,token:pr.token,
   amountUsdt:amount,tokens:pr.price?amount/pr.price:0,status:'active',created_at:Date.now()});
  return true;},t('subscribed'));}

// ----- copy trading -----
function renderCopy(){if(!$('copyGrid'))return;
 const traders=state.extras.copy.traders||[];
 $('copyGrid').innerHTML=traders.map(tr=>
  '<div class="card"><span class="tag">DEMO</span><h3>'+esc(tr.name)+'</h3>'+
  '<div class="card-price '+(+tr.roi30d>=0?'up':'down')+'">'+signed(+tr.roi30d||0,1)+'% '+
  '<small class="muted">'+t('roi30d')+'</small></div>'+
  '<p class="muted small">'+t('winRate')+': '+fmtNum(tr.winRate,0)+'% · '+t('followers')+': '+
  fmtNum(tr.followers,0)+'<br>'+t('aum')+': '+fmtNum(tr.aum,0)+' · '+t('risk')+': '+esc(tr.risk||'')+'</p>'+
  '<label class="field"><span>'+t('allocation')+'</span>'+
  '<input class="inline-input wide-input" type="number" min="0" step="any" placeholder="200"></label>'+
  '<button type="button" class="yellow-btn wide" data-follow="'+esc(tr.code||tr.id)+'">'+
  t('follow')+'</button></div>').join('');
 document.querySelectorAll('[data-follow]').forEach(b=>b.onclick=()=>{
  const input=b.closest('.card').querySelector('input');
  followTrader(b.dataset.follow,parseFloat(input.value));});
 const follows=state.extras.copy.follows||[];
 $('copyFollows').innerHTML=follows.length?follows.map(f=>{
  const active=String(f.status).toLowerCase()==='active';
  return '<div class="mini-row"><span><strong>'+esc(f.traderName||f.traderCode||'')+'</strong><br>'+
  '<small class="muted">'+esc(f.code||f.id||'')+' · '+esc(statusLabel(f.status))+'</small></span>'+
  '<span>'+t('allocation')+': '+fmtNum(f.allocation,2)+' USDT</span>'+
  '<span class="'+((+f.profit||0)>=0?'up':'down')+'">'+t('profit')+': '+signed(+f.profit||0)+' USDT</span>'+
  (active?'<button type="button" class="ghost-btn small-btn" data-unfollow="'+esc(f.code||f.id)+'">'+
   t('unfollow')+'</button>':'')+'</div>';}).join('')
  :'<p class="muted small">'+t('noFollows')+'</p>';
 document.querySelectorAll('[data-unfollow]').forEach(b=>b.onclick=()=>unfollowTrader(b.dataset.unfollow));}
async function followTrader(key,allocation){const tr=findBy(state.extras.copy.traders,key);if(!tr)return;
 if(!allocation||allocation<=0)return toast(t('enterAmount'));
 if(allocation>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 await extrasWrite('followTrader',{traderId:tr.id,traderCode:tr.code,allocation,demo:true},()=>{
  if(!debit('USDT',allocation))return false;
  state.extras.copy.follows.unshift({id:uid('fol'),code:'FOL-'+Date.now().toString(36).toUpperCase(),
   traderCode:tr.code||tr.id,traderName:tr.name,allocation,roi30d:+tr.roi30d||0,status:'active',
   started_at:Date.now(),profit:0});return true;},t('following'));}
async function unfollowTrader(key){const f=findBy(state.extras.copy.follows,key);if(!f)return;
 await extrasWrite('unfollowTrader',{id:f.id,code:f.code,demo:true},()=>{
  const tr=findBy(state.extras.copy.traders,f.traderCode);
  const roi=f.roi30d!=null?+f.roi30d:(tr?+tr.roi30d||0:0);
  const profit=(+f.allocation||0)*roi/100*0.1;
  credit('USDT',Math.max(0,(+f.allocation||0)+profit));
  f.profit=profit;f.status='completed';return true;},t('unfollowed'));}

// ----- bots -----
function renderBots(){if(!$('botList'))return;
 const bots=state.extras.bots.bots||[];
 $('botList').innerHTML=bots.length?bots.map(b=>{
  const running=String(b.status).toLowerCase()==='running';
  const param=b.params?(b.params.grids!=null?t('grids')+': '+esc(b.params.grids):
   b.params.intervalHours!=null?t('intervalHours')+': '+esc(b.params.intervalHours):''):'';
  return '<div class="mini-row"><span><strong>'+esc(String(b.type||'').toUpperCase())+' · '+
   esc(b.symbol)+'</strong><br><small class="muted">'+esc(b.code||b.id||'')+' · '+param+
   '</small></span><span>'+t('investment')+': '+fmtNum(b.investment,2)+' USDT</span>'+
   '<span class="'+((+b.profit||0)>=0?'up':'down')+'">'+t('profit')+': '+signed(+b.profit||0)+' USDT</span>'+
   '<span>'+esc(statusLabel(b.status))+'</span>'+
   (running?'<button type="button" class="ghost-btn small-btn" data-stop-bot="'+esc(b.code||b.id)+'">'+
    t('stopBot')+'</button>':'')+'</div>';}).join('')
  :'<p class="muted small">'+t('noBots')+'</p>';
 document.querySelectorAll('[data-stop-bot]').forEach(b=>b.onclick=()=>stopBot(b.dataset.stopBot));}
async function createBot(){const type=$('botType').value,symbol=$('botSymbol').value;
 const investment=parseFloat($('botInvestment').value);
 const paramVal=parseFloat($('botParam').value)||(type==='grid'?20:24);
 const params=type==='grid'?{grids:paramVal}:{intervalHours:paramVal};
 if(!investment||investment<=0)return toast(t('enterAmount'));
 if(investment>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 const ok=await extrasWrite('createBot',{type,symbol,investment,params,demo:true},()=>{
  if(!debit('USDT',investment))return false;
  state.extras.bots.bots.unshift({id:uid('bot'),code:'BOT-'+Date.now().toString(36).toUpperCase(),
   type,symbol,investment,status:'running',params,profit:0,
   startPrice:market(symbol).price,created_at:Date.now()});return true;},t('botCreated'));
 if(ok)$('botInvestment').value='';}
async function stopBot(key){const b=findBy(state.extras.bots.bots,key);if(!b)return;
 await extrasWrite('stopBot',{id:b.id,code:b.code,demo:true},()=>{
  const profit=(+b.profit||0)||(+b.investment||0)*0.015;
  credit('USDT',Math.max(0,(+b.investment||0)+profit));
  b.profit=profit;b.status='stopped';return true;},t('botStopped'));}

// ----- referral -----
function renderReferral(){if(!$('refCode'))return;
 const r=state.extras.referral||{};const stats=r.stats||{};
 $('refCode').textContent=r.code||'—';
 $('refLink').textContent=r.link||(r.code?refLinkFor(r.code):'—');
 $('refStats').innerHTML=
  '<div class="stat"><span>'+t('totalReferrals')+'</span><strong>'+
   fmtNum(stats.totalReferrals!=null?stats.totalReferrals:(r.referrals||[]).length,0)+'</strong></div>'+
  '<div class="stat"><span>'+t('totalBonus')+'</span><strong>'+
   fmtNum(stats.totalBonusUsdt||0,2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('commissionRate')+'</span><strong>'+
   fmtNum(stats.commissionRate||0,0)+'%</strong></div>';
 const rows=r.referrals||[];
 $('refList').innerHTML=rows.length?rows.map(x=>
  '<div class="mini-row"><span><strong>'+esc(x.name)+'</strong><br><small class="muted">'+
  esc(statusLabel(x.status))+'</small></span>'+
  '<span class="up">'+t('bonus')+': +'+fmtNum(x.bonus||0,2)+' USDT</span>'+
  '<span class="muted">'+t('joined')+': '+(x.joined_at?fmtTime(x.joined_at):'—')+'</span></div>').join('')
  :'<p class="muted small">'+t('noReferrals')+'</p>';}
async function inviteReferral(){const name=$('inviteName').value.trim();if(!name)return;
 const ok=await extrasWrite('inviteReferral',{name,demo:true},()=>{
  const r=state.extras.referral;
  r.referrals.unshift({id:uid('ref'),name,status:'joined',bonus:10,joined_at:Date.now()});
  r.stats.totalReferrals=(+r.stats.totalReferrals||0)+1;
  r.stats.totalBonusUsdt=(+r.stats.totalBonusUsdt||0)+10;
  credit('USDT',10);return true;},t('referralInvited'));
 if(ok)$('inviteName').value='';}
async function setReferralCode(){const code=$('refNewCode').value.trim();
 if(!/^[A-Za-z0-9_-]{3,20}$/.test(code))return toast(t('invalidCode'));
 const ok=await extrasWrite('setReferralCode',{code,demo:true},()=>{
  state.extras.referral.code=code;state.extras.referral.link=refLinkFor(code);return true;},
  t('codeSet'));
 if(ok)$('refNewCode').value='';}
function copyText(txt){if(navigator.clipboard&&navigator.clipboard.writeText)
  navigator.clipboard.writeText(txt).then(()=>toast(t('copied')),()=>toast(txt));
 else toast(txt);}


// ----- options -----
function optSpot(symbol){const m=state.markets.find(x=>x.symbol===symbol);return m?m.price:0;}
function optIntrinsic(type,strike,spot){return type==='put'?Math.max(0,strike-spot):Math.max(0,spot-strike);}
function optPremiumEstimate(type,strike,spot,days){
 if(!spot||!strike)return 0;
 const intrinsic=optIntrinsic(type,strike,spot);
 const timeValue=spot*0.045*Math.sqrt(Math.max(days,1)/30);
 const moneyness=Math.abs(Math.log(strike/spot));
 return Math.max(spot*0.001,intrinsic+timeValue*Math.exp(-moneyness*2.2));}
function generatedChain(symbol){
 const spot=optSpot(symbol)||market().price;const days=+$('optExpiry').value||14;
 const expiry=Date.now()+days*86400000;const rows=[];
 [0.9,0.95,1,1.05,1.1].forEach(f=>{
  const strike=+(spot*f).toPrecision(6);
  ['call','put'].forEach(type=>{
   rows.push({id:'chain-'+type+'-'+strike,code:'OPT-CHAIN',symbol,type,strike,expiry,expiryDays:days,
    premium:+optPremiumEstimate(type,strike,spot,days).toPrecision(6),
    impliedVolatility:52+Math.round(Math.abs(f-1)*120),
    delta:type==='call'?Math.max(0.05,Math.min(0.95,0.5-(f-1)*4)):Math.max(-0.95,Math.min(-0.05,-0.5-(f-1)*4))});});});
 return rows;}
function updateOptionsPreview(){
 if(!$('optPreview'))return;
 const symbol=$('optSymbol').value||state.symbol;const spot=optSpot(symbol);
 const strike=parseFloat($('optStrike').value)||0;
 const days=+$('optExpiry').value||14;
 const qty=parseFloat($('optQty').value)||0;
 let premium=parseFloat($('optPremium').value);
 if(!premium||premium<=0)premium=optPremiumEstimate(state.optType,strike||spot,spot,days);
 $('optAvail').textContent=t('available')+': '+fmtNum(state.wallet.USDT||0,2)+' USDT · '+
  t('spotPrice')+': '+fmtPrice(spot)+' USDT';
 const cost=premium*qty;
 const breakeven=state.optType==='put'?strike-premium:strike+premium;
 const payoffUp=optIntrinsic(state.optType,strike,spot*1.1)*qty-cost;
 const payoffDown=optIntrinsic(state.optType,strike,spot*0.9)*qty-cost;
 $('optPreview').innerHTML=
  '<div class="mini-row"><span>'+t('totalPremium')+'</span><strong>'+fmtNum(cost,2)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('breakeven')+'</span><strong>'+fmtPrice(breakeven)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('maxLoss')+'</span><strong class="down">-'+fmtNum(cost,2)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('payoff')+' (+10%)</span><strong class="'+(payoffUp>=0?'up':'down')+'">'+signed(payoffUp)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('payoff')+' (-10%)</span><strong class="'+(payoffDown>=0?'up':'down')+'">'+signed(payoffDown)+' USDT</strong></div>';}
function renderOptions(){
 if(!$('optChainBody'))return;
 $('optCallTab').classList.toggle('active',state.optType==='call');
 $('optPutTab').classList.toggle('active',state.optType==='put');
 const o=state.extras.options||{};
 const symbol=$('optSymbol').value||state.symbol;
 if(!$('optStrike').value)$('optStrike').value=String(+optSpot(symbol).toPrecision(6)||'');
 let chain=Array.isArray(o.chain)?o.chain:[];
 if(!chain.length)chain=generatedChain(symbol);
 $('optChainBody').innerHTML=chain.map((c,i)=>{
  const type=String(c.type||c.optionType||'call').toLowerCase();
  const expiry=c.expiry||c.expiryDate||c.expiresAt;
  return '<tr><td><strong>'+esc(c.symbol||c.underlying||symbol)+'</strong></td>'+
  '<td class="'+(type==='put'?'down':'up')+'"><strong>'+t(type==='put'?'put':'call')+'</strong></td>'+
  '<td class="num">'+fmtPrice(c.strike)+'</td>'+
  '<td>'+(expiry?fmtTime(+expiry<1e12&&+expiry>1e9?+expiry*1000:expiry):((c.expiryDays||'')+' '+t('days')))+'</td>'+
  '<td class="num">'+fmtPrice(c.premium)+'</td>'+
  '<td class="num">'+fmtNum(c.impliedVolatility!=null?c.impliedVolatility:c.iv,0)+'%</td>'+
  '<td class="num">'+fmtNum(c.delta,2)+'</td>'+
  '<td><button type="button" class="ghost-btn small-btn" data-opt-chain="'+i+'">'+t('buy')+'</button></td></tr>';}).join('');
 document.querySelectorAll('[data-opt-chain]').forEach(b=>b.onclick=()=>{
  const c=chain[+b.dataset.optChain];if(!c)return;
  state.optType=String(c.type||c.optionType||'call').toLowerCase()==='put'?'put':'call';
  if(c.symbol||c.underlying)$('optSymbol').value=c.symbol||c.underlying;
  $('optStrike').value=c.strike||'';$('optPremium').value=c.premium||'';
  if(c.expiryDays)$('optExpiry').value=String(c.expiryDays);
  renderOptions();window.scrollTo({top:0,behavior:'smooth'});});
 const rows=Array.isArray(o.positions)?o.positions:[];
 const open=rows.filter(p=>String(p.status||'open').toLowerCase()==='open');
 $('optStats').innerHTML=
  '<div class="stat"><span>'+t('openPositionsCount')+'</span><strong>'+open.length+'</strong></div>'+
  '<div class="stat"><span>'+t('totalPremium')+'</span><strong>'+
   fmtNum(open.reduce((a,p)=>a+(+p.premium||0)*(+p.quantity||+p.contracts||1),0),2)+' USDT</strong></div>';
 $('optPositionsBody').innerHTML=rows.map(p=>{
  const type=String(p.type||p.optionType||'call').toLowerCase();
  const sym=p.symbol||p.underlying||symbol;const spot=optSpot(sym);
  const qty=+p.quantity||+p.contracts||+p.amount||1;
  const payoff=optIntrinsic(type,+p.strike||0,spot)*qty;
  const isOpen=String(p.status||'open').toLowerCase()==='open';
  const expiry=p.expiry||p.expiryDate||p.expiresAt;
  return '<tr><td><strong>'+esc(sym)+'</strong><br><small class="muted">'+esc(p.code||p.id||'')+'</small></td>'+
  '<td class="'+(type==='put'?'down':'up')+'"><strong>'+t(type==='put'?'put':'call')+'</strong></td>'+
  '<td class="num">'+fmtPrice(p.strike)+'</td><td class="num">'+fmtPrice(spot)+'</td>'+
  '<td class="num">'+fmtPrice(p.premium)+'</td><td class="num">'+fmtQty(qty)+'</td>'+
  '<td class="num"><strong>'+fmtNum(isOpen?payoff:(+p.payout||0),2)+' USDT</strong></td>'+
  '<td>'+(expiry?fmtTime(+expiry<1e12&&+expiry>1e9?+expiry*1000:expiry):'—')+'</td>'+
  '<td>'+esc(statusLabel(p.status||'open'))+'</td>'+
  '<td>'+(isOpen?'<button type="button" class="yellow-btn small-btn" data-settle-opt="'+
   esc(p.code||p.id)+'">'+t('settle')+'</button>':'')+'</td></tr>';}).join('');
 $('optEmpty').classList.toggle('hidden',rows.length>0);
 document.querySelectorAll('[data-settle-opt]').forEach(b=>b.onclick=()=>settleOption(b.dataset.settleOpt));
 updateOptionsPreview();}
async function buyOption(){
 const symbol=$('optSymbol').value||state.symbol;const spot=optSpot(symbol);
 const strike=parseFloat($('optStrike').value);
 const expiryDays=+$('optExpiry').value||14;
 const expiry=Date.now()+expiryDays*86400000;
 const quantity=parseFloat($('optQty').value);
 let premium=parseFloat($('optPremium').value);
 if(!strike||strike<=0)return toast(t('enterPrice'));
 if(!quantity||quantity<=0)return toast(t('enterAmount'));
 if(!premium||premium<=0)premium=optPremiumEstimate(state.optType,strike,spot,expiryDays);
 const cost=premium*quantity;
 if(cost>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 await extrasWrite('buyOption',{symbol,underlying:symbol,type:state.optType,optionType:state.optType,
  strike,expiry,expiryDays,premium,quantity,contracts:quantity,amount:cost,demo:true},()=>{
  if(!debit('USDT',cost))return false;
  if(!Array.isArray(state.extras.options.positions))state.extras.options.positions=[];
  state.extras.options.positions.unshift({id:uid('opt'),code:'OPT-'+Date.now().toString(36).toUpperCase(),
   symbol,underlying:symbol,type:state.optType,strike,expiry,expiryDays,premium,quantity,
   status:'open',created_at:Date.now()});return true;},t('optionBought'));}
async function settleOption(key){
 const p=findBy((state.extras.options||{}).positions,key);if(!p)return;
 const type=String(p.type||p.optionType||'call').toLowerCase();
 const qty=+p.quantity||+p.contracts||+p.amount||1;
 const spot=optSpot(p.symbol||p.underlying);
 const payout=optIntrinsic(type,+p.strike||0,spot)*qty;
 await extrasWrite('settleOption',{id:p.id,code:p.code,demo:true},()=>{
  credit('USDT',payout);p.status='settled';p.payout=payout;
  p.pnl=payout-(+p.premium||0)*qty;p.settled_at=Date.now();return true;},t('optionSettled'));}

// ----- margin -----
const MARGIN_APR=10;
function marginPnl(p){
 const m=state.markets.find(x=>x.symbol===p.symbol);
 const mark=m?m.price:(+p.markPrice||+p.entryPrice||0);
 const margin=+p.margin||+p.amount||0;const lev=+p.leverage||1;
 const qty=+p.quantity||(margin*lev/Math.max(+p.entryPrice||mark,1e-12));
 const pnl=p.side==='short'?qty*((+p.entryPrice||mark)-mark):qty*(mark-(+p.entryPrice||mark));
 const borrowed=+p.borrowed||+p.borrowAmount||margin*(lev-1);
 const days=Math.max(0,(Date.now()-(p.created_at||Date.now()))/86400000);
 const interest=borrowed*(+p.interestRate||MARGIN_APR)/100*days/365;
 return{mark,qty,pnl,borrowed,interest,margin,lev};}
function updateMarginPreview(){
 if(!$('marginPreview'))return;
 const m=market($('marginSymbol').value||state.symbol);
 const lev=+$('marginLeverage').value||1;
 const margin=parseFloat($('marginAmount').value)||0;
 $('marginLevVal').textContent=lev+'x';
 $('marginAvail').textContent=t('available')+': '+fmtNum(state.wallet.USDT||0,2)+' USDT';
 $('marginPreview').innerHTML=
  '<div class="mini-row"><span>'+t('markPrice')+'</span><strong>'+fmtPrice(m.price)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('marginBorrowed')+'</span><strong>'+fmtNum(margin*(lev-1),2)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('estQuantity')+'</span><strong>'+fmtQty(m.price?margin*lev/m.price:0)+' '+esc(m.base)+'</strong></div>'+
  '<div class="mini-row"><span>'+t('interestRate')+'</span><strong>'+MARGIN_APR+'% APR</strong></div>'+
  '<div class="mini-row"><span>'+t('estLiquidation')+'</span><strong>'+fmtPrice(liqPrice(m.price,lev,state.marginSide))+' USDT</strong></div>';}
function renderMargin(){
 if(!$('marginPositionsBody'))return;
 $('marginLongTab').classList.toggle('active',state.marginSide==='long');
 $('marginShortTab').classList.toggle('active',state.marginSide==='short');
 const rows=((state.extras.margin||{}).positions)||[];
 const open=rows.filter(p=>String(p.status||'open').toLowerCase()==='open');
 $('marginStats').innerHTML=
  '<div class="stat"><span>'+t('openPositionsCount')+'</span><strong>'+open.length+'</strong></div>'+
  '<div class="stat"><span>'+t('totalMargin')+'</span><strong>'+fmtNum(open.reduce((a,p)=>a+(+p.margin||+p.amount||0),0),2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('marginBorrowed')+'</span><strong>'+fmtNum(open.reduce((a,p)=>a+marginPnl(p).borrowed,0),2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('totalPnl')+'</span><strong>'+signed(open.reduce((a,p)=>a+marginPnl(p).pnl,0))+' USDT</strong></div>';
 $('marginPositionsBody').innerHTML=rows.map(p=>{
  const r=marginPnl(p);const isOpen=String(p.status||'open').toLowerCase()==='open';
  const pnl=isOpen?r.pnl:(+p.realizedPnl||0);
  return '<tr><td><strong>'+esc(p.symbol)+'</strong><br><small class="muted">'+esc(p.code||p.id||'')+'</small></td>'+
  '<td class="'+(p.side==='short'?'down':'up')+'"><strong>'+esc(String(p.side||'long').toUpperCase())+' '+esc(p.leverage||1)+'x</strong></td>'+
  '<td class="num">'+fmtPrice(p.entryPrice)+'</td><td class="num">'+fmtPrice(r.mark)+'</td>'+
  '<td class="num">'+fmtNum(r.margin,2)+'</td><td class="num">'+fmtNum(r.borrowed,2)+'</td>'+
  '<td class="num">'+fmtPrice(p.liquidationPrice||liqPrice(+p.entryPrice||r.mark,r.lev,p.side))+'</td>'+
  '<td class="num '+(pnl>=0?'up':'down')+'"><strong>'+signed(pnl)+' USDT</strong></td>'+
  '<td>'+esc(statusLabel(p.status||'open'))+'</td>'+
  '<td>'+(isOpen?'<button type="button" class="ghost-btn small-btn" data-close-margin="'+
   esc(p.code||p.id)+'">'+t('closeMargin')+'</button>':'')+'</td></tr>';}).join('');
 $('marginEmpty').classList.toggle('hidden',rows.length>0);
 document.querySelectorAll('[data-close-margin]').forEach(b=>b.onclick=()=>closeMargin(b.dataset.closeMargin));
 updateMarginPreview();}
async function openMargin(){
 const symbol=$('marginSymbol').value||state.symbol;
 const leverage=Math.max(1,Math.min(10,+$('marginLeverage').value||1));
 const margin=parseFloat($('marginAmount').value);
 if(!margin||margin<=0)return toast(t('enterAmount'));
 if(margin>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 const m=market(symbol);const borrowAmount=margin*(leverage-1);
 await extrasWrite('openMargin',{symbol,side:state.marginSide,leverage,margin,amount:margin,
  borrowAmount,borrowed:borrowAmount,demo:true},()=>{
  if(!debit('USDT',margin))return false;
  if(!Array.isArray(state.extras.margin.positions))state.extras.margin.positions=[];
  state.extras.margin.positions.unshift({id:uid('mgn'),code:'MGN-'+Date.now().toString(36).toUpperCase(),
   symbol,side:state.marginSide,leverage,margin,borrowed:borrowAmount,interestRate:MARGIN_APR,
   entryPrice:m.price,markPrice:m.price,quantity:margin*leverage/m.price,
   liquidationPrice:liqPrice(m.price,leverage,state.marginSide),status:'open',created_at:Date.now()});
  return true;},t('marginOpened'));}
async function closeMargin(key){
 const p=findBy((state.extras.margin||{}).positions,key);if(!p)return;
 await extrasWrite('closeMargin',{id:p.id,code:p.code,demo:true},()=>{
  const r=marginPnl(p);
  credit('USDT',Math.max(0,r.margin+r.pnl-r.interest));
  p.status='closed';p.realizedPnl=r.pnl-r.interest;p.markPrice=r.mark;return true;},t('marginClosed'));}

// ----- loans -----
const LOAN_APR=6.5,LOAN_MAX_LTV=65,LOAN_LIQ_LTV=85;
function loanValues(collateralAsset,collateralAmount,borrowAsset,borrowAmount){
 const collateralValue=(+collateralAmount||0)*priceOf(collateralAsset);
 const borrowValue=(+borrowAmount||0)*priceOf(borrowAsset);
 const ltv=collateralValue?borrowValue/collateralValue*100:0;
 const maxBorrowValue=collateralValue*LOAN_MAX_LTV/100;
 const bp=priceOf(borrowAsset);
 return{collateralValue,borrowValue,ltv,maxBorrow:bp?maxBorrowValue/bp:0};}
function updateLoanPreview(){
 if(!$('loanPreview'))return;
 const ca=$('loanCollateralAsset').value||'ETH',ba=$('loanBorrowAsset').value||'USDT';
 const camt=parseFloat($('loanCollateralAmount').value)||0;
 const bamt=parseFloat($('loanBorrowAmount').value)||0;
 const v=loanValues(ca,camt,ba,bamt);
 $('loanAvail').textContent=t('available')+': '+fmtQty(state.wallet[ca]||0)+' '+ca;
 $('loanPreview').innerHTML=
  '<div class="mini-row"><span>'+t('collateral')+' ('+t('valueUsdt')+')</span><strong>'+fmtNum(v.collateralValue,2)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('ltv')+'</span><strong class="'+(v.ltv>LOAN_MAX_LTV?'down':'up')+'">'+fmtNum(v.ltv,1)+'%</strong></div>'+
  '<div class="mini-row"><span>'+t('maxBorrow')+' ('+LOAN_MAX_LTV+'% '+t('ltv')+')</span><strong>'+fmtQty(v.maxBorrow)+' '+esc(ba)+'</strong></div>'+
  '<div class="mini-row"><span>'+t('apr')+' / '+t('liquidationLtv')+'</span><strong>'+LOAN_APR+'% / '+LOAN_LIQ_LTV+'%</strong></div>';}
function renderLoans(){
 if(!$('loansList'))return;
 const rows=((state.extras.loans||{}).loans)||((state.extras.loans||{}).positions)||[];
 const active=rows.filter(l=>String(l.status||'active').toLowerCase()==='active');
 $('loanStats').innerHTML=
  '<div class="stat"><span>'+t('myLoans')+'</span><strong>'+active.length+'</strong></div>'+
  '<div class="stat"><span>'+t('outstanding')+'</span><strong>'+
   fmtNum(active.reduce((a,l)=>a+(+l.outstanding!=null?+l.outstanding:+l.borrowAmount||+l.amount||0)*priceOf(l.borrowAsset||'USDT'),0),2)+' USDT</strong></div>';
 $('loansList').innerHTML=rows.length?rows.map(l=>{
  const ca=l.collateralAsset||'ETH',ba=l.borrowAsset||'USDT';
  const camt=+l.collateralAmount||0;
  const outstanding=+l.outstanding!=null?+l.outstanding:(+l.borrowAmount||+l.amount||0);
  const v=loanValues(ca,camt,ba,outstanding);
  const isActive=String(l.status||'active').toLowerCase()==='active';
  return '<div class="mini-row"><span><strong>'+fmtQty(l.borrowAmount||l.amount)+' '+esc(ba)+'</strong> · '+
   t('collateral')+': '+fmtQty(camt)+' '+esc(ca)+'<br><small class="muted">'+esc(l.code||l.id||'')+' · '+
   esc(statusLabel(l.status||'active'))+' · '+fmtNum(l.apr||LOAN_APR,1)+'% '+t('apr')+'</small></span>'+
   '<span>'+t('outstanding')+': <strong>'+fmtQty(outstanding)+' '+esc(ba)+'</strong><br>'+
   '<small class="muted">'+t('ltv')+': '+fmtNum(l.ltv!=null?l.ltv:v.ltv,1)+'% · '+t('healthFactor')+': '+
   (v.ltv?fmtNum(LOAN_LIQ_LTV/v.ltv,2):'—')+'</small></span>'+
   (isActive?'<span class="inline-form"><input class="inline-input" type="number" min="0" step="any" placeholder="'+
    esc(fmtQty(outstanding))+'" aria-label="'+t('repay')+'">'+
    '<button type="button" class="yellow-btn small-btn" data-repay-loan="'+esc(l.code||l.id)+'">'+
    t('repay')+'</button></span>':'')+'</div>';}).join('')
  :'<p class="muted small">'+t('noLoans')+'</p>';
 document.querySelectorAll('[data-repay-loan]').forEach(b=>b.onclick=()=>{
  const input=b.closest('.mini-row').querySelector('input');
  repayLoan(b.dataset.repayLoan,parseFloat(input.value));});
 updateLoanPreview();}
async function borrowLoan(){
 const collateralAsset=$('loanCollateralAsset').value;
 const borrowAsset=$('loanBorrowAsset').value;
 const collateralAmount=parseFloat($('loanCollateralAmount').value);
 const borrowAmount=parseFloat($('loanBorrowAmount').value);
 const termDays=+$('loanTerm').value||30;
 if(!collateralAmount||collateralAmount<=0||!borrowAmount||borrowAmount<=0)return toast(t('enterAmount'));
 if(collateralAmount>(state.wallet[collateralAsset]||0)+1e-12)
  return toast(t('insufficient')+' ('+collateralAsset+')');
 const v=loanValues(collateralAsset,collateralAmount,borrowAsset,borrowAmount);
 if(v.ltv>LOAN_MAX_LTV)return toast(t('ltvTooHigh')+' '+LOAN_MAX_LTV+'%');
 const ok=await extrasWrite('borrowLoan',{collateralAsset,collateralAmount,borrowAsset,
  borrowAmount,amount:borrowAmount,termDays,apr:LOAN_APR,ltv:v.ltv,demo:true},()=>{
  if(!debit(collateralAsset,collateralAmount))return false;
  credit(borrowAsset,borrowAmount);
  if(!Array.isArray(state.extras.loans.loans))state.extras.loans.loans=[];
  state.extras.loans.loans.unshift({id:uid('loan'),code:'LOAN-'+Date.now().toString(36).toUpperCase(),
   collateralAsset,collateralAmount,borrowAsset,borrowAmount,outstanding:borrowAmount,
   apr:LOAN_APR,ltv:v.ltv,termDays,status:'active',created_at:Date.now()});return true;},t('loanBorrowed'));
 if(ok){$('loanCollateralAmount').value='';$('loanBorrowAmount').value='';}}
async function repayLoan(key,amount){
 const l=findBy(((state.extras.loans||{}).loans)||[],key)||findBy(((state.extras.loans||{}).positions)||[],key);if(!l)return;
 const ba=l.borrowAsset||'USDT';
 const outstanding=+l.outstanding!=null?+l.outstanding:(+l.borrowAmount||+l.amount||0);
 const repay=Math.min(amount&&amount>0?amount:outstanding,outstanding);
 if(repay<=0)return toast(t('enterAmount'));
 if(repay>(state.wallet[ba]||0)+1e-12)return toast(t('insufficient')+' ('+ba+')');
 await extrasWrite('repayLoan',{id:l.id,code:l.code,amount:repay,demo:true},()=>{
  if(!debit(ba,repay))return false;
  l.outstanding=Math.max(0,outstanding-repay);
  if(l.outstanding<=1e-12){l.status='repaid';
   credit(l.collateralAsset||'ETH',+l.collateralAmount||0);}
  return true;},t('loanRepaid'));}

// ----- pay -----
function payCard(){const p=state.extras.pay||{};return p.card||{};}
function cardFrozen(card){return !!(card.frozen||card.isFrozen);}
function cardLimit(card,key){const lim=card.limits||{};
 if(card[key]!=null)return +card[key]||0;
 return +lim[key.replace('Limit','')]||0;}
function renderPay(){
 if(!$('payCardVisual'))return;
 const p=state.extras.pay||{};const card=payCard();
 const frozen=cardFrozen(card);
 const last4=card.last4||String(card.cardNumber||card.number||'4242').slice(-4);
 $('payCardVisual').className='pay-card'+(frozen?' frozen':'');
 $('payCardVisual').innerHTML=
  '<div class="pay-card-top"><strong>'+esc(card.brand||'Linn Pay')+'</strong><span class="demo-badge">DEMO</span></div>'+
  '<div class="pay-card-chip" aria-hidden="true"></div>'+
  '<div class="pay-card-number">•••• •••• •••• '+esc(last4)+'</div>'+
  '<div class="pay-card-bottom"><span><small>'+t('cardHolder')+'</small><br>'+esc(card.holder||card.holderName||'LINN (DEMO)')+'</span>'+
  '<span><small>'+t('expiry')+'</small><br>'+esc(card.expiry||'12/28')+'</span>'+
  (frozen?'<span class="pay-frozen-badge">❄ '+t('cardFrozen')+'</span>':'')+'</div>';
 $('payFreezeBtn').textContent=t(frozen?'unfreezeCard':'freezeCard');
 const daily=cardLimit(card,'dailyLimit'),online=cardLimit(card,'onlineLimit');
 if(document.activeElement!==$('payDailyLimit'))$('payDailyLimit').value=daily||'';
 if(document.activeElement!==$('payOnlineLimit'))$('payOnlineLimit').value=online||'';
 const txs=Array.isArray(p.transactions)?p.transactions:[];
 const today=new Date().toDateString();
 const spent=txs.filter(x=>new Date(x.created_at||x.time||0).toDateString()===today)
  .reduce((a,x)=>a+(+x.amount||0)*priceOf(x.asset||'USDT'),0);
 $('payStats').innerHTML=
  '<div class="stat"><span>'+t('spentToday')+'</span><strong>'+fmtNum(spent,2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('dailyLimit')+'</span><strong>'+fmtNum(daily,2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('status')+'</span><strong>'+t(frozen?'cardFrozen':'active')+'</strong></div>';
 const asset=$('payAsset').value||'USDT';
 $('payAvail').textContent=t('available')+': '+fmtQty(state.wallet[asset]||0)+' '+asset;
 $('payTxList').innerHTML=txs.length?txs.map(x=>
  '<div class="mini-row"><span><strong>'+esc(x.merchant||x.merchantName||'Merchant (DEMO)')+'</strong>'+
  (x.note?'<br><small class="muted">'+esc(x.note)+'</small>':'')+
  '<br><small class="muted">'+esc(x.code||x.id||'')+' · '+esc(statusLabel(x.status||'completed'))+'</small></span>'+
  '<span class="down"><strong>-'+fmtQty(x.amount)+' '+esc(x.asset||'USDT')+'</strong></span>'+
  '<span class="muted">'+((x.created_at||x.time)?fmtTime(x.created_at||x.time):'')+'</span></div>').join('')
  :'<p class="muted small">'+t('noPayTx')+'</p>';}
async function payMerchant(){
 const merchant=$('payMerchantName').value.trim();
 const asset=$('payAsset').value||'USDT';
 const amount=parseFloat($('payAmount').value);
 const note=$('payNote').value.trim();
 if(!merchant)return toast(t('merchantName'));
 if(!amount||amount<=0)return toast(t('enterAmount'));
 if(cardFrozen(payCard()))return toast(t('cardFrozen'));
 const daily=cardLimit(payCard(),'dailyLimit');
 if(daily&&amount*priceOf(asset)>daily)return toast(t('overDailyLimit'));
 if(amount>(state.wallet[asset]||0)+1e-12)return toast(t('insufficient')+' ('+asset+')');
 const ok=await extrasWrite('payMerchant',{merchant,merchantName:merchant,asset,amount,note,demo:true},()=>{
  if(!debit(asset,amount))return false;
  if(!Array.isArray(state.extras.pay.transactions))state.extras.pay.transactions=[];
  state.extras.pay.transactions.unshift({id:uid('pay'),code:'PAY-'+Date.now().toString(36).toUpperCase(),
   merchant,asset,amount,note,status:'completed',created_at:Date.now()});return true;},t('paymentSent'));
 if(ok){$('payAmount').value='';$('payNote').value='';}}
async function updateCard(frozen){
 const dailyLimit=parseFloat($('payDailyLimit').value)||0;
 const onlineLimit=parseFloat($('payOnlineLimit').value)||0;
 await extrasWrite('updateCard',{frozen,isFrozen:frozen,dailyLimit,onlineLimit,
  limits:{daily:dailyLimit,online:onlineLimit},demo:true},()=>{
  if(!state.extras.pay.card)state.extras.pay.card={};
  state.extras.pay.card.frozen=frozen;state.extras.pay.card.isFrozen=frozen;
  state.extras.pay.card.dailyLimit=dailyLimit;state.extras.pay.card.onlineLimit=onlineLimit;
  return true;},t('cardUpdated'));}

// ----- web3 -----
function web3Addresses(){const w=state.extras.web3||{};
 return Array.isArray(w.addresses)?w.addresses:[];}
function renderWeb3(){
 if(!$('web3Addresses'))return;
 const w=state.extras.web3||{};
 const addrs=web3Addresses();
 $('web3Addresses').innerHTML=addrs.length?addrs.map(a=>{
  const address=a.address||a.value||'';
  return '<div class="mini-row"><span><strong>'+esc(a.network||a.chain||'Demo Chain')+'</strong>'+
  (a.asset?' · '+esc(a.asset):'')+'<br><code class="mono">'+esc(address)+'</code></span>'+
  '<button type="button" class="ghost-btn small-btn" data-copy-addr="'+esc(address)+'">'+t('copy')+'</button></div>';}).join('')
  :'<p class="muted small">—</p>';
 document.querySelectorAll('[data-copy-addr]').forEach(b=>b.onclick=()=>copyText(b.dataset.copyAddr));
 const first=addrs[0]||{};
 $('web3ReceiveBox').innerHTML='<span>'+t('demoAddress')+' ('+esc(first.network||'Demo')+')</span>'+
  '<code>'+esc(first.address||'DEMO-0x0000')+'</code>'+
  '<button type="button" class="ghost-btn small-btn" id="web3ReceiveCopy">'+t('copy')+'</button>';
 const rc=$('web3ReceiveCopy');if(rc)rc.onclick=()=>copyText(first.address||'');
 const asset=$('web3Asset').value||'USDT';
 $('web3Avail').textContent=t('available')+': '+fmtQty(state.wallet[asset]||0)+' '+asset;
 const dapps=Array.isArray(w.dapps)?w.dapps:(Array.isArray(w.dApps)?w.dApps:[]);
 $('web3Dapps').innerHTML=dapps.length?dapps.map(d=>
  '<div class="card"><span class="tag">DEMO</span><div class="dapp-icon">'+esc(d.emoji||'🧩')+'</div>'+
  '<h3>'+esc(d.name)+'</h3><p class="muted small">'+esc(d.category||'')+'</p>'+
  '<p>'+esc(d.description||'')+'</p>'+
  '<button type="button" class="yellow-btn wide" data-dapp="'+esc(d.name)+'">'+t('connectDemo')+'</button></div>').join('')
  :'<p class="empty">—</p>';
 document.querySelectorAll('[data-dapp]').forEach(b=>b.onclick=()=>toast(b.dataset.dapp+' · DEMO'));
 const txs=Array.isArray(w.transactions)?w.transactions:[];
 $('web3TxList').innerHTML=txs.length?txs.map(x=>{
  const isSend=String(x.type||x.direction||'send').toLowerCase()==='send';
  return '<div class="mini-row"><span><strong class="'+(isSend?'down':'up')+'">'+
   t(isSend?'send':'receive')+'</strong> '+fmtQty(x.amount)+' '+esc(x.asset||'USDT')+
   '<br><small class="muted mono">'+esc(x.hash||x.txHash||x.code||x.id||'')+'</small></span>'+
   '<span class="muted">'+esc(x.to||x.from||x.address||'')+'</span>'+
   '<span>'+esc(statusLabel(x.status||'completed'))+'</span>'+
   '<span class="muted">'+((x.created_at||x.time)?fmtTime(x.created_at||x.time):'')+'</span></div>';}).join('')
  :'<p class="muted small">'+t('noWeb3Tx')+'</p>';}
async function web3Send(){
 const asset=$('web3Asset').value||'USDT';
 const to=$('web3To').value.trim();
 const amount=parseFloat($('web3Amount').value);
 if(!to)return toast(t('recipientAddress'));
 if(!amount||amount<=0)return toast(t('enterAmount'));
 if(amount>(state.wallet[asset]||0)+1e-12)return toast(t('insufficient')+' ('+asset+')');
 const ok=await extrasWrite('web3Send',{asset,to,address:to,amount,demo:true},()=>{
  if(!debit(asset,amount))return false;
  if(!Array.isArray(state.extras.web3.transactions))state.extras.web3.transactions=[];
  state.extras.web3.transactions.unshift({id:uid('w3'),code:'W3-'+Date.now().toString(36).toUpperCase(),
   type:'send',asset,amount,to,hash:'DEMO-0x'+Math.random().toString(16).slice(2,14),
   status:'completed',created_at:Date.now()});return true;},t('web3Sent'));
 if(ok)$('web3Amount').value='';}
async function web3Receive(){
 const asset=$('web3Asset').value||'USDT';
 const amount=parseFloat($('web3ReceiveAmount').value);
 const first=web3Addresses()[0]||{};
 const address=first.address||'DEMO-0x0000';
 if(!amount||amount<=0)return toast(t('enterAmount'));
 const ok=await extrasWrite('web3Receive',{asset,address,amount,demo:true},()=>{
  credit(asset,amount);
  if(!Array.isArray(state.extras.web3.transactions))state.extras.web3.transactions=[];
  state.extras.web3.transactions.unshift({id:uid('w3'),code:'W3-'+Date.now().toString(36).toUpperCase(),
   type:'receive',asset,amount,from:'Demo faucet',address,
   hash:'DEMO-0x'+Math.random().toString(16).slice(2,14),status:'completed',created_at:Date.now()});
  return true;},t('web3Received'));
 if(ok)$('web3ReceiveAmount').value='';}


// ----- academy -----
function lessonText(l,field){
 if(lang==='my'&&l[field+'My'])return l[field+'My'];
 return l[field]||'';}
function lessonQuiz(l){return l.quiz||{question:l.question,questionMy:l.questionMy,
 options:l.options,optionsMy:l.optionsMy,correctIndex:l.correctIndex};}
function lessonDone(l){
 const a=state.extras.academy||{};
 if(l.completed||l.status==='completed')return true;
 const done=a.completedLessons||a.completed||[];
 return Array.isArray(done)&&done.some(x=>String(x)===String(l.id)||String(x)===String(l.code));}
function renderAcademy(){
 if(!$('academyGrid'))return;
 const a=state.extras.academy||{};
 const lessons=Array.isArray(a.lessons)?a.lessons:[];
 const doneCount=lessons.filter(lessonDone).length;
 const points=a.points!=null?a.points:lessons.filter(lessonDone).reduce((s,l)=>s+(+l.points||10),0);
 const rewards=a.totalRewards!=null?a.totalRewards:
  lessons.filter(lessonDone).reduce((s,l)=>s+(+l.reward||0),0);
 $('academyStats').innerHTML=
  '<div class="stat"><span>'+t('completedLessons')+'</span><strong>'+doneCount+' / '+lessons.length+'</strong></div>'+
  '<div class="stat"><span>'+t('points')+'</span><strong>'+fmtNum(points,0)+'</strong></div>'+
  '<div class="stat"><span>'+t('totalRewards')+'</span><strong>'+fmtNum(rewards,2)+' USDT</strong></div>';
 $('academyGrid').innerHTML=lessons.length?lessons.map(l=>{
  const q=lessonQuiz(l);
  const options=(lang==='my'&&q.optionsMy)?q.optionsMy:(q.options||[]);
  const done=lessonDone(l);
  const key=esc(l.code||l.id||'');
  return '<div class="card"><span class="tag">'+esc(lessonText(l,'level')||'DEMO')+'</span> '+
  (done?'<span class="tag">✓ '+t('completed')+'</span>':'')+
  '<h3>'+esc(lessonText(l,'title'))+'</h3>'+
  '<p class="muted small">'+fmtNum(l.minutes||l.durationMinutes||5,0)+' '+t('minutes')+
  ' · '+t('reward')+': <strong class="up">'+fmtNum(l.reward||0,2)+' USDT</strong></p>'+
  '<p>'+esc(lessonText(l,'description'))+'</p>'+
  '<p><strong>'+t('quiz')+':</strong> '+esc((lang==='my'&&q.questionMy)?q.questionMy:(q.question||''))+'</p>'+
  '<div class="quiz-options" data-quiz="'+key+'">'+
  options.map((opt,i)=>'<label class="quiz-option"><input type="radio" name="quiz-'+key+'" value="'+i+'"'+
   (done?' disabled':'')+'> '+esc(opt)+'</label>').join('')+'</div>'+
  '<button type="button" class="yellow-btn wide" data-quiz-submit="'+key+'"'+(done?' disabled':'')+'>'+
  t(done?'completed':'submitAnswer')+'</button></div>';}).join('')
  :'<p class="empty">—</p>';
 document.querySelectorAll('[data-quiz-submit]').forEach(b=>b.onclick=()=>{
  const key=b.dataset.quizSubmit;
  const picked=document.querySelector('input[name="quiz-'+CSS.escape(key)+'"]:checked');
  completeQuiz(key,picked?+picked.value:-1);});}
async function completeQuiz(key,answerIndex){
 const lessons=((state.extras.academy||{}).lessons)||[];
 const l=findBy(lessons,key);if(!l)return;
 if(lessonDone(l))return toast(t('alreadyCompleted'));
 if(answerIndex==null||answerIndex<0)return toast(t('chooseAnswer'));
 const q=lessonQuiz(l);
 const options=q.options||[];
 const answer=options[answerIndex];
 await extrasWrite('completeQuiz',{lessonId:l.id,lessonCode:l.code,id:l.id,code:l.code,
  answer,answerIndex,demo:true},()=>{
  if(q.correctIndex!=null&&+q.correctIndex!==answerIndex){toast(t('quizWrong'));return false;}
  l.completed=true;l.status='completed';
  const a=state.extras.academy;
  a.points=(+a.points||0)+(+l.points||10);
  a.totalRewards=(+a.totalRewards||0)+(+l.reward||0);
  if(!Array.isArray(a.completedLessons))a.completedLessons=[];
  a.completedLessons.push(l.code||l.id);
  credit('USDT',+l.reward||0);return true;},t('quizCorrect'));}

// ----- vip -----
function vipTiers(){const v=state.extras.vip||{};
 return Array.isArray(v.tiers)&&v.tiers.length?v.tiers:seedExtras().vip.tiers;}
function renderVip(){
 if(!$('vipTiersBody'))return;
 const v=state.extras.vip||{};
 const tiers=[...vipTiers()].sort((a,b)=>(+a.volumeRequired||+a.minVolume||0)-(+b.volumeRequired||+b.minVolume||0));
 const volume=+v.volume30d||+v.volume||0;
 let current=tiers[0]||{};
 tiers.forEach(tr=>{if(volume>=(+tr.volumeRequired||+tr.minVolume||0))current=tr;});
 if(v.tier!=null){const match=tiers.find(tr=>String(tr.tier)===String(v.tier)||
   String(tr.name)===String(v.tier));if(match&&volume===0)current=match;}
 const idx=tiers.indexOf(current);
 const next=tiers[idx+1]||null;
 const curReq=+current.volumeRequired||+current.minVolume||0;
 const nextReq=next?(+next.volumeRequired||+next.minVolume||0):curReq;
 const pct=next&&nextReq>curReq?Math.max(0,Math.min(100,(volume-curReq)/(nextReq-curReq)*100)):100;
 $('vipStats').innerHTML=
  '<div class="stat"><span>'+t('currentTier')+'</span><strong>'+esc(current.name||('VIP '+(current.tier!=null?current.tier:0)))+'</strong></div>'+
  '<div class="stat"><span>'+t('volume30d')+'</span><strong>'+fmtNum(volume,2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('feeDiscount')+'</span><strong>'+fmtNum(v.feeDiscount!=null?v.feeDiscount:(current.feeDiscount||current.discount||0),0)+'%</strong></div>'+
  '<div class="stat"><span>'+t('points')+'</span><strong>'+fmtNum(v.points||0,0)+'</strong></div>';
 $('vipProgressLabel').textContent=next?
  t('progressToNext')+' '+esc(next.name||('VIP '+next.tier))+': '+fmtNum(volume,0)+' / '+fmtNum(nextReq,0)+' USDT':
  t('highestTier');
 $('vipProgressFill').style.width=pct.toFixed(1)+'%';
 $('vipTiersBody').innerHTML=tiers.map(tr=>{
  const isCur=tr===current;
  const benefits=Array.isArray(tr.benefits)?tr.benefits.join(', '):String(tr.benefits||'');
  return '<tr'+(isCur?' class="vip-current"':'')+'><td><strong>'+esc(tr.name||('VIP '+(tr.tier!=null?tr.tier:'')))+
  '</strong>'+(isCur?' <span class="tag">'+t('currentTier')+'</span>':'')+'</td>'+
  '<td class="num">'+fmtNum(tr.volumeRequired!=null?tr.volumeRequired:tr.minVolume,0)+'</td>'+
  '<td class="num">'+fmtNum(tr.makerFee,3)+'%</td><td class="num">'+fmtNum(tr.takerFee,3)+'%</td>'+
  '<td class="num">'+fmtNum(tr.feeDiscount!=null?tr.feeDiscount:tr.discount,0)+'%</td>'+
  '<td>'+esc(benefits)+'</td></tr>';}).join('');}

// ----- api keys -----
function maskedKey(k){
 const raw=k.key||k.apiKey||k.maskedKey||k.prefix||'';
 const s=String(raw);
 if(s.includes('•')||s.includes('...')||s.includes('…'))return s;
 if(s.length<=12)return s?('••••'+s.slice(-4)):'••••';
 return s.slice(0,8)+'••••••••'+s.slice(-4);}
function showApiSecret(secret){
 if(!secret)return;
 $('apiSecretValue').textContent=secret;
 $('apiSecretBox').classList.remove('hidden');
 window.scrollTo({top:0,behavior:'smooth'});}
function renderApiKeys(){
 if(!$('apiKeysList'))return;
 const box=state.extras.apiKeys||{};
 const keys=Array.isArray(box)?box:(Array.isArray(box.keys)?box.keys:[]);
 $('apiKeysList').innerHTML=keys.length?keys.map(k=>{
  const perms=Array.isArray(k.permissions)?k.permissions.join(', '):String(k.permissions||'read');
  const revoked=String(k.status||'active').toLowerCase()==='revoked';
  return '<div class="mini-row"><span><strong>'+esc(k.name||'API key')+'</strong><br>'+
   '<code class="mono">'+esc(maskedKey(k))+'</code><br><small class="muted">'+
   t('permissions')+': '+esc(perms)+' · '+esc(statusLabel(k.status||'active'))+'</small></span>'+
   '<span class="muted">'+t('createdAt')+': '+((k.created_at||k.createdAt)?fmtTime(k.created_at||k.createdAt):'—')+
   '<br>'+t('lastUsed')+': '+((k.lastUsed||k.last_used)?fmtTime(k.lastUsed||k.last_used):t('neverUsed'))+'</span>'+
   (revoked?'':'<button type="button" class="ghost-btn small-btn" data-revoke-key="'+
    esc(k.code||k.id)+'">'+t('revoke')+'</button>')+'</div>';}).join('')
  :'<p class="muted small">'+t('noApiKeys')+'</p>';
 document.querySelectorAll('[data-revoke-key]').forEach(b=>b.onclick=()=>revokeApiKey(b.dataset.revokeKey));}
function randomDemoToken(prefix){
 let s='';const chars='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
 for(let i=0;i<28;i++)s+=chars[Math.floor(Math.random()*chars.length)];
 return prefix+s;}
async function createApiKey(){
 const name=$('apiKeyName').value.trim();if(!name)return toast(t('keyName'));
 const permissions=[];
 if($('apiPermRead').checked)permissions.push('read');
 if($('apiPermTrade').checked)permissions.push('trade');
 if(!permissions.length)permissions.push('read');
 state.lastApiSecret='';
 let localSecret='';
 const ok=await extrasWrite('createApiKey',{name,permissions,demo:true},()=>{
  const key=randomDemoToken('lbx_demo_');
  localSecret=randomDemoToken('lbx_secret_demo_');
  if(!state.extras.apiKeys||Array.isArray(state.extras.apiKeys))state.extras.apiKeys={keys:[]};
  if(!Array.isArray(state.extras.apiKeys.keys))state.extras.apiKeys.keys=[];
  state.extras.apiKeys.keys.unshift({id:uid('key'),code:'KEY-'+Date.now().toString(36).toUpperCase(),
   name,key,permissions,status:'active',created_at:Date.now(),lastUsed:null});
  return true;},t('apiKeyCreated'));
 if(ok){$('apiKeyName').value='';
  showApiSecret(state.lastApiSecret||localSecret);
  state.lastApiSecret='';}}
async function revokeApiKey(key){
 const box=state.extras.apiKeys||{};
 const keys=Array.isArray(box)?box:(box.keys||[]);
 const k=findBy(keys,key);if(!k)return;
 await extrasWrite('revokeApiKey',{id:k.id,code:k.code,demo:true},()=>{
  k.status='revoked';return true;},t('apiKeyRevoked'));}

// ----- sub-accounts -----
function subAccountsList(){const s=state.extras.subAccounts||{};
 return Array.isArray(s)?s:(Array.isArray(s.accounts)?s.accounts:[]);}
function subBalance(acc,asset){
 if(acc.balances&&acc.balances[asset]!=null)return +acc.balances[asset]||0;
 if(asset==='USDT')return +acc.balanceUsdt||+acc.balance||0;
 return 0;}
function setSubBalance(acc,asset,value){
 if(!acc.balances||typeof acc.balances!=='object')acc.balances={};
 acc.balances[asset]=value;
 if(asset==='USDT')acc.balanceUsdt=value;}
function renderSubAccounts(){
 if(!$('subAccountsList'))return;
 const accounts=subAccountsList();
 const totalUsdt=accounts.reduce((a,acc)=>a+subBalance(acc,'USDT'),0);
 $('subStats').innerHTML=
  '<div class="stat"><span>'+t('subAccounts')+'</span><strong>'+accounts.length+'</strong></div>'+
  '<div class="stat"><span>'+t('balance')+' (USDT)</span><strong>'+fmtNum(totalUsdt,2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('mainAccount')+'</span><strong>'+fmtNum(state.wallet.USDT||0,2)+' USDT</strong></div>';
 const options='<option value="main">'+t('mainAccount')+'</option>'+
  accounts.map(acc=>'<option value="'+esc(acc.code||acc.id)+'">'+esc(acc.name||acc.code||acc.id)+'</option>').join('');
 for(const id of['subFrom','subTo']){const el=$(id);const cur=el.value;
  el.innerHTML=options;
  if([...el.options].some(o=>o.value===cur))el.value=cur;
  else el.value=id==='subTo'&&accounts.length?String(accounts[0].code||accounts[0].id):'main';}
 $('subAccountsList').innerHTML=accounts.length?accounts.map(acc=>{
  const bals=acc.balances&&typeof acc.balances==='object'?
   Object.entries(acc.balances).filter(([,v])=>+v>0)
    .map(([a,v])=>fmtQty(v)+' '+esc(a)).join(' · '):'';
  return '<div class="mini-row"><span><strong>'+esc(acc.name||'Sub-account')+'</strong>'+
   (acc.email?'<br><small class="muted">'+esc(acc.email)+'</small>':'')+
   '<br><small class="muted">'+esc(acc.code||acc.id||'')+' · '+esc(statusLabel(acc.status||'active'))+'</small></span>'+
   '<span><strong>'+fmtNum(subBalance(acc,'USDT'),2)+' USDT</strong>'+
   (bals?'<br><small class="muted">'+bals+'</small>':'')+'</span></div>';}).join('')
  :'<p class="muted small">'+t('noSubAccounts')+'</p>';}
async function createSubAccount(){
 const name=$('subName').value.trim();if(!name)return toast(t('subName'));
 const email=$('subEmail').value.trim();
 const ok=await extrasWrite('createSubAccount',{name,email,demo:true},()=>{
  if(!state.extras.subAccounts||Array.isArray(state.extras.subAccounts))
   state.extras.subAccounts={accounts:[]};
  if(!Array.isArray(state.extras.subAccounts.accounts))state.extras.subAccounts.accounts=[];
  state.extras.subAccounts.accounts.unshift({id:uid('sub'),
   code:'SUB-'+Date.now().toString(36).toUpperCase(),name,email,
   balances:{USDT:0},balanceUsdt:0,status:'active',created_at:Date.now()});return true;},
  t('subCreated'));
 if(ok){$('subName').value='';$('subEmail').value='';}}
async function transferSubAccount(){
 const from=$('subFrom').value,to=$('subTo').value;
 const asset=$('subTransferAsset').value||'USDT';
 const amount=parseFloat($('subTransferAmount').value);
 if(from===to)return toast(t('sameAccount'));
 if(!amount||amount<=0)return toast(t('enterAmount'));
 const accounts=subAccountsList();
 const fromAcc=from==='main'?null:findBy(accounts,from);
 const toAcc=to==='main'?null:findBy(accounts,to);
 if(from!=='main'&&!fromAcc)return;
 if(to!=='main'&&!toAcc)return;
 const fromBal=from==='main'?(state.wallet[asset]||0):subBalance(fromAcc,asset);
 if(amount>fromBal+1e-12)return toast(t('insufficient')+' ('+asset+')');
 const ok=await extrasWrite('transferSubAccount',{fromAccountId:from,from,toAccountId:to,to,
  subAccountId:to==='main'?from:to,asset,amount,demo:true},()=>{
  if(from==='main'){if(!debit(asset,amount))return false;}
  else setSubBalance(fromAcc,asset,subBalance(fromAcc,asset)-amount);
  if(to==='main')credit(asset,amount);
  else setSubBalance(toAcc,asset,subBalance(toAcc,asset)+amount);
  return true;},t('transferDone'));
 if(ok)$('subTransferAmount').value='';}

// ----- tax -----
function taxRecords(){
 const tx=state.extras.tax||{};
 let rows=Array.isArray(tx)?tx:(tx.records||tx.trades||tx.events||tx.rows||[]);
 if(!Array.isArray(rows))rows=[];
 if(rows.length)return rows;
 return (state.orders||[]).filter(o=>o.status==='FILLED').map(o=>({
  time:o.time,symbol:o.symbol,side:o.side,amount:o.amount,price:o.price,
  proceeds:o.side==='sell'?o.total:0,costBasis:o.side==='buy'?o.total:0,
  gain:0,fee:o.total*0.001}));}
function taxRowValues(r){
 const side=String(r.side||r.type||'').toLowerCase();
 const amount=+r.amount||+r.quantity||0;
 const price=+r.price||0;
 const total=+r.total||amount*price;
 const proceeds=r.proceeds!=null?+r.proceeds:(side==='sell'?total:0);
 const costBasis=r.costBasis!=null?+r.costBasis:(r.cost!=null?+r.cost:(side==='buy'?total:0));
 const fee=r.fee!=null?+r.fee:(r.feeUsdt!=null?+r.feeUsdt:0);
 const gain=r.gain!=null?+r.gain:(r.pnl!=null?+r.pnl:(side==='sell'?proceeds-costBasis-fee:0));
 return{side,amount,price,proceeds,costBasis,fee,gain};}
function renderTax(){
 if(!$('taxBody'))return;
 const tx=state.extras.tax||{};
 const summary=(tx&&tx.summary)||{};
 const rows=taxRecords();
 const computed=rows.reduce((a,r)=>{const v=taxRowValues(r);
  a.proceeds+=v.proceeds;a.cost+=v.costBasis;a.gain+=v.gain;a.fees+=v.fee;return a;},
  {proceeds:0,cost:0,gain:0,fees:0});
 const proceeds=summary.totalProceeds!=null?+summary.totalProceeds:computed.proceeds;
 const cost=summary.totalCost!=null?+summary.totalCost:(summary.totalCostBasis!=null?+summary.totalCostBasis:computed.cost);
 const gain=summary.realizedGain!=null?+summary.realizedGain:(summary.totalGain!=null?+summary.totalGain:computed.gain);
 const fees=summary.totalFees!=null?+summary.totalFees:computed.fees;
 const year=summary.taxYear||summary.year||tx.year||tx.taxYear||new Date().getFullYear();
 $('taxStats').innerHTML=
  '<div class="stat"><span>'+t('taxYear')+'</span><strong>'+esc(year)+' (DEMO)</strong></div>'+
  '<div class="stat"><span>'+t('totalProceeds')+'</span><strong>'+fmtNum(proceeds,2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('totalCost')+'</span><strong>'+fmtNum(cost,2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('realizedGain')+'</span><strong class="'+(gain>=0?'up':'down')+'">'+signed(gain)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('totalFees')+'</span><strong>'+fmtNum(fees,2)+' USDT</strong></div>'+
  '<div class="stat"><span>'+t('taxRecords')+'</span><strong>'+rows.length+'</strong></div>';
 $('taxBody').innerHTML=rows.map(r=>{
  const v=taxRowValues(r);const when=r.time||r.date||r.created_at;
  return '<tr><td>'+(when?fmtTime(+when<1e12&&+when>1e9?+when*1000:when):'—')+'</td>'+
  '<td><strong>'+esc(r.symbol||r.asset||'')+'</strong></td>'+
  '<td class="'+(v.side==='sell'?'down':'up')+'"><strong>'+esc(v.side.toUpperCase())+'</strong></td>'+
  '<td class="num">'+fmtQty(v.amount)+'</td><td class="num">'+fmtPrice(v.price)+'</td>'+
  '<td class="num">'+fmtNum(v.proceeds,2)+'</td><td class="num">'+fmtNum(v.costBasis,2)+'</td>'+
  '<td class="num '+(v.gain>=0?'up':'down')+'">'+signed(v.gain)+'</td>'+
  '<td class="num">'+fmtNum(v.fee,2)+'</td></tr>';}).join('');
 $('taxEmpty').classList.toggle('hidden',rows.length>0);}
function buildTaxCsv(){
 const rows=[['date','symbol','side','amount','price','proceeds_usdt','cost_basis_usdt','gain_loss_usdt','fee_usdt','demo']];
 taxRecords().forEach(r=>{const v=taxRowValues(r);
  const when=r.time||r.date||r.created_at;
  rows.push([when?new Date(+when<1e12&&+when>1e9?+when*1000:when).toISOString():'',
   r.symbol||r.asset||'',v.side,v.amount,v.price,v.proceeds.toFixed(2),
   v.costBasis.toFixed(2),v.gain.toFixed(2),v.fee.toFixed(2),'DEMO']);});
 return rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');}
async function downloadTaxCsv(){
 let csv='';
 try{const d=await api('taxReport');
  if(d&&typeof d.csv==='string'&&d.csv.trim())csv=d.csv;
  else if(d&&typeof d.raw==='string'&&d.raw.includes(',')&&d.raw.includes('\n'))csv=d.raw;
  else if(d&&d.tax){state.extras.tax=d.tax;renderTax();}}
 catch(e){/* generate client-side below */}
 if(!csv)csv=buildTaxCsv();
 const blob=new Blob([csv],{type:'text/csv'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);
 a.download='linn-binance-demo-tax-report.csv';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 toast(t('downloadCsv'));}

// ----- extras 3: adv bots / futures grid / dual / shark fin / mining / otc /
// gift cards / red packets / square / announcements (all DEMO) -----
function preserveInputs(id){const box=$(id);const vals={};if(!box)return vals;
 box.querySelectorAll('input').forEach(i=>{if(i.id)vals[i.id]=i.value;});return vals;}
function restoreInputs(vals){Object.keys(vals||{}).forEach(id=>{const el=$(id);if(el)el.value=vals[id];});}
function prefillRange(symId,loId,hiId){const sym=$(symId)&&$(symId).value;if(!sym)return;
 const p=market(sym).price;if(!p)return;
 const lo=$(loId),hi=$(hiId);
 if(lo&&!lo.value)lo.value=String(+(p*0.9).toPrecision(6));
 if(hi&&!hi.value)hi.value=String(+(p*1.1).toPrecision(6));}
function rangeBotRow(b,stopAttr){const running=String(b.status).toLowerCase()==='running';
 const detail=b.type==='dca'
  ?t('dcaAmount')+': '+fmtNum(b.amount,2)+' USDT · '+t('intervalHours')+': '+esc(b.intervalHours||24)
  :t('priceRange')+': '+fmtPrice(b.lowerPrice)+' – '+fmtPrice(b.upperPrice)+' · '+t('gridCount')+': '+esc(b.grids||'—');
 const dir=b.direction?' · '+esc(String(b.direction).toUpperCase())+(b.leverage?' '+esc(b.leverage)+'x':''):'';
 return '<div class="mini-row"><span><strong>'+esc(String(b.type||'grid').toUpperCase())+' · '+
  esc(b.symbol||'')+dir+'</strong><br><small class="muted">'+esc(b.code||b.id||'')+' · '+detail+
  '</small></span><span>'+t('investment')+': '+fmtNum(b.investment,2)+' USDT</span>'+
  '<span class="'+((+b.profit||0)>=0?'up':'down')+'">'+t('profit')+': '+signed(+b.profit||0)+' USDT</span>'+
  '<span>'+esc(statusLabel(b.status))+'</span>'+
  (running?'<button type="button" class="ghost-btn small-btn" '+stopAttr+'="'+esc(b.code||b.id)+'">'+
   t('stopBot')+'</button>':'')+'</div>';}

// ----- advanced bots + backtest -----
function renderAdvBots(){if(!$('advBotList'))return;
 prefillRange('advGridSymbol','advLower','advUpper');prefillRange('btSymbol','btLower','btUpper');
 const bots=state.extras.advBots.bots||[];
 $('advBotList').innerHTML=bots.length?bots.map(b=>rangeBotRow(b,'data-stop-adv')).join('')
  :'<p class="muted small">'+t('noAdvBots')+'</p>';
 document.querySelectorAll('[data-stop-adv]').forEach(b=>b.onclick=()=>stopAdvBot(b.dataset.stopAdv));
 if(state.backtestResult)renderBacktest(state.backtestResult);}
async function createAdvBot(kind){
 const symbol=$(kind==='dca'?'advDcaSymbol':'advGridSymbol').value||state.symbol;
 const investment=parseFloat($(kind==='dca'?'advDcaInvestment':'advInvestment').value);
 if(!investment||investment<=0)return toast(t('enterAmount'));
 if(investment>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 let body;
 if(kind==='dca'){const amount=parseFloat($('advDcaAmount').value);
  const intervalHours=parseFloat($('advDcaInterval').value)||24;
  if(!amount||amount<=0)return toast(t('enterAmount'));
  body={type:'dca',symbol,amount,intervalHours,investment,demo:true};}
 else{const lowerPrice=parseFloat($('advLower').value),upperPrice=parseFloat($('advUpper').value);
  const grids=Math.max(2,Math.round(parseFloat($('advGrids').value)||20));
  if(!(lowerPrice>0)||!(upperPrice>lowerPrice))return toast(t('invalidRange'));
  body={type:'grid',symbol,lowerPrice,upperPrice,grids,investment,demo:true};}
 const ok=await extrasWrite('createAdvBot',body,()=>{
  if(!debit('USDT',investment))return false;
  state.extras.advBots.bots.unshift({id:uid('adv'),code:'ADV-'+Date.now().toString(36).toUpperCase(),
   ...body,status:'running',profit:0,startPrice:market(symbol).price,created_at:Date.now()});
  return true;},t('advBotCreated'));
 if(ok)renderAdvBots();}
async function stopAdvBot(key){const b=findBy(state.extras.advBots.bots,key);if(!b)return;
 await extrasWrite('stopAdvBot',{id:b.id,code:b.code,demo:true},()=>{
  const profit=(+b.profit||0)||(+b.investment||0)*0.015;
  credit('USDT',Math.max(0,(+b.investment||0)+profit));
  b.profit=profit;b.status='stopped';return true;},t('advBotStopped'));}
function localBacktest(p){let seed=11;const key=p.symbol+p.lowerPrice+p.upperPrice+p.grids+p.days;
 for(const ch of String(key))seed=seed*31+ch.charCodeAt(0);
 const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
 const steps=Math.max(20,Math.min(180,p.days*2));const start=market(p.symbol).price||p.lowerPrice;
 let price=start,equity=p.investment,peak=equity,maxDd=0,trades=0,level=null;
 const spacing=(p.upperPrice-p.lowerPrice)/Math.max(1,p.grids);
 const curve=[equity];
 for(let i=0;i<steps;i++){const prev=price;
  price=Math.max(p.lowerPrice*0.92,Math.min(p.upperPrice*1.08,price*(1+(rnd()-0.492)*0.02)));
  const lv=Math.floor((price-p.lowerPrice)/spacing);
  if(level!=null&&lv!==level&&price>=p.lowerPrice&&price<=p.upperPrice){
   trades+=Math.abs(lv-level);
   equity+=Math.abs(lv-level)*(p.investment/Math.max(1,p.grids))*(spacing/Math.max(price,1e-9))*0.9;}
  level=lv;
  const marked=equity*(0.85+0.15*price/start);
  peak=Math.max(peak,marked);maxDd=Math.max(maxDd,peak?(peak-marked)/peak*100:0);
  curve.push(+marked.toFixed(2));}
 const finalEquity=curve[curve.length-1];
 return{symbol:p.symbol,returnPct:+((finalEquity-p.investment)/p.investment*100).toFixed(2),
  trades,maxDrawdown:+maxDd.toFixed(2),finalEquity,investment:p.investment,equityCurve:curve};}
function renderBacktest(r){const box=$('btResult');if(!box||!r)return;
 const curve=Array.isArray(r.equityCurve)?r.equityCurve:(Array.isArray(r.curve)?r.curve:[]);
 box.innerHTML=
  '<div class="mini-row"><span>'+t('returnPct')+'</span><strong class="'+((+r.returnPct||0)>=0?'up':'down')+'">'+
   signed(+r.returnPct||0)+'%</strong></div>'+
  '<div class="mini-row"><span>'+t('tradesCount')+'</span><strong>'+fmtNum(r.trades||0,0)+'</strong></div>'+
  '<div class="mini-row"><span>'+t('maxDrawdown')+'</span><strong class="down">'+
   fmtNum(r.maxDrawdown||0,2)+'%</strong></div>'+
  (r.finalEquity!=null?'<div class="mini-row"><span>'+t('payout')+'</span><strong>'+
   fmtNum(r.finalEquity,2)+' USDT</strong></div>':'');
 const cv=$('btCanvas');if(!cv||curve.length<2)return;
 const dpr=window.devicePixelRatio||1;const w=cv.clientWidth||560,h=160;
 cv.width=w*dpr;cv.height=h*dpr;const ctx=cv.getContext('2d');ctx.scale(dpr,dpr);
 const min=Math.min(...curve),max=Math.max(...curve),span=(max-min)||1;
 ctx.clearRect(0,0,w,h);ctx.beginPath();
 curve.forEach((v,i)=>{const x=8+(w-16)*i/(curve.length-1);
  const y=h-12-(h-24)*(v-min)/span;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
 ctx.strokeStyle=(+r.returnPct||0)>=0?'#0ecb81':'#f6465d';ctx.lineWidth=2;ctx.stroke();
 ctx.fillStyle='#848e9c';ctx.font='11px sans-serif';
 ctx.fillText(t('equityCurve')+' · '+fmtNum(min,0)+' – '+fmtNum(max,0)+' USDT',8,14);}
async function runBacktest(){const symbol=$('btSymbol').value||state.symbol;
 const lowerPrice=parseFloat($('btLower').value),upperPrice=parseFloat($('btUpper').value);
 const grids=Math.max(2,Math.round(parseFloat($('btGrids').value)||20));
 const investment=parseFloat($('btInvestment').value)||1000;
 const days=Math.max(1,Math.round(parseFloat($('btDays').value)||30));
 if(!(lowerPrice>0)||!(upperPrice>lowerPrice))return toast(t('invalidRange'));
 if(!(investment>0))return toast(t('enterAmount'));
 const params={symbol,lowerPrice,upperPrice,grids,investment,days};
 const local=localBacktest(params);state.backtestResult=local;
 state.lastExtrasResponse=null;
 await extrasWrite('backtestBot',{...params,demo:true},()=>{
  state.extras.advBots.backtest=local;return true;},t('backtestDone'));
 const d=state.lastExtrasResponse;
 const remote=d&&(d.backtest||d.result||(d.data&&(d.data.backtest||d.data.result)));
 if(remote&&(remote.returnPct!=null||remote.trades!=null))state.backtestResult=remote;
 else if(state.extras.advBots.backtest&&state.extras.advBots.backtest.returnPct!=null)
  state.backtestResult=state.extras.advBots.backtest;
 renderBacktest(state.backtestResult);}

// ----- futures grid -----
function renderFuturesGrid(){if(!$('fgList'))return;
 prefillRange('fgSymbol','fgLower','fgUpper');
 $('fgLevVal').textContent=($('fgLeverage').value||1)+'x';
 $('fgAvail').textContent=t('available')+': '+fmtNum(state.wallet.USDT||0,2)+' USDT';
 const bots=state.extras.futuresGrid.bots||[];
 $('fgList').innerHTML=bots.length?bots.map(b=>rangeBotRow(
   {type:'futures grid',...b},'data-stop-fg')).join('')
  :'<p class="muted small">'+t('noFuturesGrids')+'</p>';
 document.querySelectorAll('[data-stop-fg]').forEach(b=>b.onclick=()=>stopFuturesGrid(b.dataset.stopFg));}
async function createFuturesGrid(){const symbol=$('fgSymbol').value||state.symbol;
 const direction=$('fgDirection').value||'neutral';
 const leverage=Math.max(1,Math.min(50,+$('fgLeverage').value||1));
 const lowerPrice=parseFloat($('fgLower').value),upperPrice=parseFloat($('fgUpper').value);
 const grids=Math.max(2,Math.round(parseFloat($('fgGrids').value)||20));
 const investment=parseFloat($('fgInvestment').value);
 if(!(lowerPrice>0)||!(upperPrice>lowerPrice))return toast(t('invalidRange'));
 if(!investment||investment<=0)return toast(t('enterAmount'));
 if(investment>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 const body={symbol,direction,leverage,lowerPrice,upperPrice,grids,investment,demo:true};
 await extrasWrite('createFuturesGrid',body,()=>{
  if(!debit('USDT',investment))return false;
  state.extras.futuresGrid.bots.unshift({id:uid('fg'),code:'FG-'+Date.now().toString(36).toUpperCase(),
   ...body,status:'running',profit:0,startPrice:market(symbol).price,created_at:Date.now()});
  return true;},t('fgCreated'));}
async function stopFuturesGrid(key){const b=findBy(state.extras.futuresGrid.bots,key);if(!b)return;
 await extrasWrite('stopFuturesGrid',{id:b.id,code:b.code,demo:true},()=>{
  const profit=(+b.profit||0)||(+b.investment||0)*0.02;
  credit('USDT',Math.max(0,(+b.investment||0)+profit));
  b.profit=profit;b.status='stopped';return true;},t('fgStopped'));}

// ----- dual investment / shark fin -----
function subRow(s,settleAttr){const active=String(s.status).toLowerCase()==='active';
 return '<div class="mini-row"><span><strong>'+esc(s.asset||'')+'</strong><br><small class="muted">'+
  esc(s.code||s.id||'')+' · '+t('apr')+': '+fmtNum(s.apr!=null?s.apr:(s.aprHigh||0),2)+'%'+
  (s.targetPrice?' · '+t('targetPrice')+': '+fmtPrice(s.targetPrice):'')+
  (s.lowerPrice?' · '+t('priceRange')+': '+fmtPrice(s.lowerPrice)+' – '+fmtPrice(s.upperPrice):'')+
  '</small></span><span>'+fmtNum(s.amount,2)+' USDT</span>'+
  '<span class="muted">'+t('settlementDate')+': '+(s.settlementDate?fmtTime(s.settlementDate):'—')+'</span>'+
  (s.payout!=null?'<span class="up">'+t('payout')+': '+fmtNum(s.payout,2)+' USDT</span>':'')+
  '<span>'+esc(statusLabel(s.status))+'</span>'+
  (active?'<button type="button" class="ghost-btn small-btn" '+settleAttr+'="'+esc(s.code||s.id)+'">'+
   t('settle')+'</button>':'')+'</div>';}
function renderDual(){if(!$('dualProducts'))return;
 const vals=preserveInputs('dualProducts');
 $('dualProducts').innerHTML=(state.extras.dual.products||[]).map(p=>
  '<div class="card"><span class="tag">DEMO</span><h3>'+esc(p.asset)+' / USDT</h3>'+
  '<p class="muted small">'+t('targetPrice')+': <strong>'+fmtPrice(p.targetPrice)+'</strong><br>'+
  t('apr')+': <strong class="up">'+fmtNum(p.apr,2)+'%</strong> · '+t('termDays')+': '+esc(p.termDays||'—')+'<br>'+
  t('settlementDate')+': '+(p.settlementDate?fmtTime(p.settlementDate):'—')+'<br>'+
  t('minAmount')+': '+fmtNum(p.minAmount||0,2)+' USDT</p>'+
  '<label class="field"><span>'+t('amount')+' (USDT)</span>'+
  '<input id="dualAmt-'+esc(p.id||p.code)+'" type="number" min="0" step="any" inputmode="decimal" placeholder="100"></label>'+
  '<button type="button" class="yellow-btn wide" data-sub-dual="'+esc(p.code||p.id)+'">'+
  t('subscribe')+' (DEMO)</button></div>').join('');
 restoreInputs(vals);
 document.querySelectorAll('[data-sub-dual]').forEach(b=>b.onclick=()=>subscribeDual(b.dataset.subDual));
 const subs=state.extras.dual.subscriptions||[];
 $('dualSubs').innerHTML=subs.length?subs.map(s=>subRow(s,'data-settle-dual')).join('')
  :'<p class="muted small">'+t('noDualSubs')+'</p>';
 document.querySelectorAll('[data-settle-dual]').forEach(b=>b.onclick=()=>settleDual(b.dataset.settleDual));}
async function subscribeDual(key){const p=findBy(state.extras.dual.products,key);if(!p)return;
 const input=$('dualAmt-'+(p.id||p.code));const amount=parseFloat(input&&input.value);
 if(!amount||amount<=0)return toast(t('enterAmount'));
 if(p.minAmount&&amount<+p.minAmount)return toast(t('minAmount')+': '+fmtNum(p.minAmount,2)+' USDT');
 if(amount>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 await extrasWrite('subscribeDual',{productId:p.id,code:p.code,asset:p.asset,amount,demo:true},()=>{
  if(!debit('USDT',amount))return false;
  state.extras.dual.subscriptions.unshift({id:uid('dual'),code:'DUALS-'+Date.now().toString(36).toUpperCase(),
   productId:p.id,asset:p.asset,targetPrice:p.targetPrice,apr:p.apr,amount,termDays:p.termDays,
   settlementDate:p.settlementDate||Date.now()+86400000*(+p.termDays||7),
   status:'active',created_at:Date.now()});return true;},t('dualSubscribed'));}
async function settleDual(key){const s=findBy(state.extras.dual.subscriptions,key);if(!s)return;
 await extrasWrite('settleDual',{id:s.id,code:s.code,demo:true},()=>{
  const payout=(+s.amount||0)*(1+(+s.apr||0)/100*(+s.termDays||7)/365);
  credit('USDT',payout);s.payout=+payout.toFixed(2);s.status='settled';return true;},
  t('dualSettled'));}
function renderSharkFin(){if(!$('sharkProducts'))return;
 const vals=preserveInputs('sharkProducts');
 $('sharkProducts').innerHTML=(state.extras.sharkFin.products||[]).map(p=>
  '<div class="card"><span class="tag">DEMO</span><h3>'+esc(p.asset)+' / USDT</h3>'+
  '<p class="muted small">'+t('priceRange')+': <strong>'+fmtPrice(p.lowerPrice)+' – '+fmtPrice(p.upperPrice)+'</strong><br>'+
  t('aprTiers')+': '+t('inRangeApr')+' <strong class="up">'+fmtNum(p.aprHigh,2)+'%</strong> · '+
  t('outRangeApr')+' '+fmtNum(p.aprLow,2)+'%<br>'+
  t('termDays')+': '+esc(p.termDays||'—')+' · '+t('settlementDate')+': '+
  (p.settlementDate?fmtTime(p.settlementDate):'—')+'<br>'+
  t('minAmount')+': '+fmtNum(p.minAmount||0,2)+' USDT</p>'+
  '<label class="field"><span>'+t('amount')+' (USDT)</span>'+
  '<input id="sharkAmt-'+esc(p.id||p.code)+'" type="number" min="0" step="any" inputmode="decimal" placeholder="100"></label>'+
  '<button type="button" class="yellow-btn wide" data-sub-shark="'+esc(p.code||p.id)+'">'+
  t('subscribe')+' (DEMO)</button></div>').join('');
 restoreInputs(vals);
 document.querySelectorAll('[data-sub-shark]').forEach(b=>b.onclick=()=>subscribeSharkFin(b.dataset.subShark));
 const subs=state.extras.sharkFin.subscriptions||[];
 $('sharkSubs').innerHTML=subs.length?subs.map(s=>subRow(s,'data-settle-shark')).join('')
  :'<p class="muted small">'+t('noSharkSubs')+'</p>';
 document.querySelectorAll('[data-settle-shark]').forEach(b=>b.onclick=()=>settleSharkFin(b.dataset.settleShark));}
async function subscribeSharkFin(key){const p=findBy(state.extras.sharkFin.products,key);if(!p)return;
 const input=$('sharkAmt-'+(p.id||p.code));const amount=parseFloat(input&&input.value);
 if(!amount||amount<=0)return toast(t('enterAmount'));
 if(p.minAmount&&amount<+p.minAmount)return toast(t('minAmount')+': '+fmtNum(p.minAmount,2)+' USDT');
 if(amount>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 await extrasWrite('subscribeSharkFin',{productId:p.id,code:p.code,asset:p.asset,amount,demo:true},()=>{
  if(!debit('USDT',amount))return false;
  state.extras.sharkFin.subscriptions.unshift({id:uid('shark'),code:'SHARKS-'+Date.now().toString(36).toUpperCase(),
   productId:p.id,asset:p.asset,lowerPrice:p.lowerPrice,upperPrice:p.upperPrice,
   aprLow:p.aprLow,aprHigh:p.aprHigh,apr:p.aprHigh,amount,termDays:p.termDays,
   settlementDate:p.settlementDate||Date.now()+86400000*(+p.termDays||14),
   status:'active',created_at:Date.now()});return true;},t('sharkSubscribed'));}
async function settleSharkFin(key){const s=findBy(state.extras.sharkFin.subscriptions,key);if(!s)return;
 await extrasWrite('settleSharkFin',{id:s.id,code:s.code,demo:true},()=>{
  const spot=priceOf(s.asset);
  const inRange=spot>=(+s.lowerPrice||0)&&spot<=(+s.upperPrice||Infinity);
  const apr=inRange?(+s.aprHigh||0):(+s.aprLow||0);
  const payout=(+s.amount||0)*(1+apr/100*(+s.termDays||14)/365);
  credit('USDT',payout);s.apr=apr;s.payout=+payout.toFixed(2);s.status='settled';return true;},
  t('sharkSettled'));}

// ----- mining -----
function renderMining(){if(!$('miningStats'))return;
 const m=state.extras.mining;const pool=m.pool||{};const earn=m.earnings||{};
 const workers=m.workers||[];
 const myHash=workers.filter(w=>String(w.status).toLowerCase()==='online')
  .reduce((a,w)=>a+(+w.hashrate||0),0);
 $('miningStats').innerHTML=
  '<div class="stat"><span>'+t('hashrate')+'</span><strong>'+fmtNum(myHash,1)+' '+esc(pool.unit||'TH/s')+'</strong></div>'+
  '<div class="stat"><span>'+t('poolHashrate')+'</span><strong>'+fmtNum(pool.hashrate||myHash,1)+' '+esc(pool.unit||'TH/s')+'</strong></div>'+
  '<div class="stat"><span>'+t('workersOnline')+'</span><strong>'+
   fmtNum(pool.workersOnline!=null?pool.workersOnline:workers.length,0)+'</strong></div>'+
  '<div class="stat"><span>'+t('unpaidEarnings')+'</span><strong class="up">'+
   fmtNum(earn.unpaid||0,2)+' '+esc(earn.asset||'USDT')+'</strong></div>'+
  '<div class="stat"><span>'+t('totalEarnings')+'</span><strong>'+
   fmtNum(earn.total||0,2)+' '+esc(earn.asset||'USDT')+'</strong></div>';
 $('miningPool').innerHTML='<div class="mini-row"><span><strong>'+esc(pool.name||t('miningPool'))+
  '</strong><br><small class="muted">'+t('coin')+': '+esc(pool.coin||'BTC')+' · '+
  t('fee')+': '+fmtNum(pool.feePercent||0,2)+'%</small></span><span class="tag">DEMO</span></div>';
 $('miningWorkers').innerHTML=workers.length?workers.map(w=>
  '<div class="mini-row"><span><strong>'+esc(w.name||w.code||w.id)+'</strong><br><small class="muted">'+
  esc(w.code||w.id||'')+' · '+t('coin')+': '+esc(w.coin||'BTC')+'</small></span>'+
  '<span>'+t('hashrate')+': '+fmtNum(w.hashrate||0,1)+' '+esc(w.unit||'TH/s')+'</span>'+
  '<span class="'+(String(w.status).toLowerCase()==='online'?'up':'down')+'">'+
  esc(statusLabel(w.status||'online'))+'</span></div>').join('')
  :'<p class="muted small">'+t('noWorkers')+'</p>';}
async function addMiner(){const name=$('minerName').value.trim()||('rig-'+Date.now().toString(36));
 const hashrate=parseFloat($('minerHashrate').value);const coin=$('minerCoin').value||'BTC';
 if(!hashrate||hashrate<=0)return toast(t('enterValid'));
 const ok=await extrasWrite('addMiner',{name,hashrate,coin,demo:true},()=>{
  const m=state.extras.mining;
  m.workers.unshift({id:uid('mine'),code:'MINE-'+Date.now().toString(36).toUpperCase(),
   name,coin,hashrate,unit:'TH/s',status:'online',created_at:Date.now()});
  m.pool.hashrate=(+m.pool.hashrate||0)+hashrate;
  m.pool.workersOnline=(+m.pool.workersOnline||0)+1;
  m.earnings.unpaid=(+m.earnings.unpaid||0)+hashrate*0.01;return true;},t('workerAdded'));
 if(ok)$('minerName').value='';}
async function claimMining(){const earn=state.extras.mining.earnings||{};
 if(!(earn.unpaid>0))return toast(t('noEarnings'));
 await extrasWrite('claimMining',{demo:true},()=>{
  const amt=+state.extras.mining.earnings.unpaid||0;if(!(amt>0))return false;
  credit(state.extras.mining.earnings.asset||'USDT',amt);
  state.extras.mining.earnings.total=(+state.extras.mining.earnings.total||0)+amt;
  state.extras.mining.earnings.unpaid=0;return true;},t('miningClaimed'));}

// ----- OTC -----
function activeOtcQuote(){return (state.extras.otc.quotes||[])
 .find(q=>String(q.status).toLowerCase()==='quoted'&&(!q.expiresAt||q.expiresAt>Date.now()))||null;}
function renderOtc(){if(!$('otcQuoteBox'))return;
 const q=activeOtcQuote();
 $('otcQuoteBox').innerHTML=q?
  '<div class="mini-row"><span>'+t('pair')+'</span><strong>'+esc(q.symbol)+' · '+
   esc(String(q.side||'').toUpperCase())+'</strong></div>'+
  '<div class="mini-row"><span>'+t('quotePrice')+'</span><strong>'+fmtPrice(q.quotePrice)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('spread')+'</span><strong>'+fmtNum(q.spreadPercent||0,3)+'%</strong></div>'+
  '<div class="mini-row"><span>'+t('amount')+'</span><strong>'+fmtQty(q.amount)+'</strong></div>'+
  '<div class="mini-row"><span>'+t('total')+'</span><strong>'+
   fmtNum(q.total!=null?q.total:(+q.amount||0)*(+q.quotePrice||0),2)+' USDT</strong></div>'+
  '<div class="mini-row"><span>'+t('quoteExpiry')+'</span><strong>'+
   (q.expiresAt?fmtTime(q.expiresAt):'—')+'</strong></div>'
  :'<p class="muted small">'+t('noQuote')+'</p>';
 $('otcAcceptBtn').classList.toggle('hidden',!q);
 const rows=state.extras.otc.quotes||[];
 $('otcHistory').innerHTML=rows.length?rows.map(x=>
  '<div class="mini-row"><span><strong>'+esc(x.symbol)+' · '+esc(String(x.side||'').toUpperCase())+
  '</strong><br><small class="muted">'+esc(x.code||x.id||'')+'</small></span>'+
  '<span>'+fmtQty(x.amount)+' @ '+fmtPrice(x.quotePrice)+'</span>'+
  '<span>'+esc(statusLabel(x.status))+'</span></div>').join('')
  :'<p class="muted small">'+t('noQuote')+'</p>';}
async function requestOtcQuote(){const symbol=$('otcPair').value||state.symbol;
 const side=$('otcSide').value||'buy';const amount=parseFloat($('otcAmount').value);
 if(!amount||amount<=0)return toast(t('enterAmount'));
 const spot=market(symbol).price;const spreadPercent=0.09;
 const quotePrice=+(spot*(side==='buy'?1+spreadPercent/100:1-spreadPercent/100)).toPrecision(10);
 const quote={id:uid('otc'),code:'OTC-'+Date.now().toString(36).toUpperCase(),symbol,side,amount,
  quotePrice,spreadPercent,total:+(amount*quotePrice).toFixed(2),status:'quoted',
  expiresAt:Date.now()+120000,created_at:Date.now()};
 await extrasWrite('requestOtcQuote',{symbol,side,amount,demo:true},()=>{
  state.extras.otc.quotes.forEach(x=>{if(String(x.status).toLowerCase()==='quoted')x.status='expired';});
  state.extras.otc.quotes.unshift(quote);return true;},t('otcQuoteReady'));}
async function acceptOtcQuote(){const q=activeOtcQuote();if(!q)return toast(t('noQuote'));
 const base=String(q.symbol||'').replace(/USDT$/,'');
 const total=+q.total||(+q.amount||0)*(+q.quotePrice||0);
 if(q.side==='buy'&&total>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 if(q.side==='sell'&&(+q.amount||0)>(state.wallet[base]||0)+1e-12)
  return toast(t('insufficient')+' ('+base+')');
 await extrasWrite('acceptOtcQuote',{id:q.id,code:q.code,demo:true},()=>{
  if(q.side==='buy'){if(!debit('USDT',total))return false;credit(base,+q.amount||0);}
  else{if(!debit(base,+q.amount||0))return false;credit('USDT',total);}
  q.status='accepted';
  state.extras.otc.orders.unshift({...q,accepted_at:Date.now()});return true;},t('otcAccepted'));}

// ----- gift cards -----
function renderGiftCards(){if(!$('giftList'))return;
 const cards=state.extras.giftCards.cards||[];
 $('giftList').innerHTML=cards.length?cards.map(c=>
  '<div class="card gift-card theme-'+esc(c.theme||'gold')+'"><span class="tag">DEMO</span>'+
  '<h3>'+fmtNum(c.amount,2)+' '+esc(c.asset||'USDT')+'</h3>'+
  '<p class="muted small">'+t('theme')+': '+esc(t('theme'+String(c.theme||'gold')[0].toUpperCase()+
   String(c.theme||'gold').slice(1))) +'<br>'+t('status')+': '+esc(statusLabel(c.status))+'</p>'+
  '<div class="demo-address"><code>'+esc(c.code||c.id)+'</code>'+
  '<button type="button" class="ghost-btn small-btn" data-copy-gift="'+esc(c.code||c.id)+'">'+
  t('copy')+'</button></div></div>').join('')
  :'<p class="muted small">'+t('noGiftCards')+'</p>';
 document.querySelectorAll('[data-copy-gift]').forEach(b=>b.onclick=()=>copyText(b.dataset.copyGift));}
async function buyGiftCard(){const amount=parseFloat($('giftAmount').value);
 const theme=$('giftTheme').value||'gold';
 if(!amount||amount<=0)return toast(t('enterAmount'));
 if(amount>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 const code='DEMO-GIFT-'+Math.random().toString(36).slice(2,8).toUpperCase();
 state.lastExtrasResponse=null;
 const ok=await extrasWrite('buyGiftCard',{amount,theme,demo:true},()=>{
  if(!debit('USDT',amount))return false;
  state.extras.giftCards.cards.unshift({id:uid('gift'),code,amount,theme,asset:'USDT',
   status:'active',created_at:Date.now()});return true;},t('giftBought'));
 if(ok){const d=state.lastExtrasResponse;
  const newest=(state.extras.giftCards.cards||[])[0];
  const shown=(d&&(d.code||(d.card&&d.card.code)||(d.giftCard&&d.giftCard.code)))||
   (newest&&newest.code)||code;
  $('giftCodeResult').innerHTML='<span>'+t('giftCode')+'</span><code>'+esc(shown)+'</code>'+
   '<button type="button" class="ghost-btn small-btn" id="giftCodeCopy">'+t('copy')+'</button>';
  $('giftCodeResult').classList.remove('hidden');
  const cb=$('giftCodeCopy');if(cb)cb.onclick=()=>copyText(shown);
  $('giftAmount').value='';}}
async function redeemGiftCard(){const code=$('giftRedeemCode').value.trim();
 if(!code)return toast(t('invalidGiftCode'));
 const card=findBy(state.extras.giftCards.cards,code);
 if(!card||String(card.status).toLowerCase()!=='active')return toast(t('invalidGiftCode'));
 const ok=await extrasWrite('redeemGiftCard',{code,demo:true},()=>{
  credit(card.asset||'USDT',+card.amount||0);card.status='redeemed';
  card.redeemed_at=Date.now();return true;},t('giftRedeemed'));
 if(ok)$('giftRedeemCode').value='';}

// ----- red packets -----
function renderRedPackets(){if(!$('redList'))return;
 const packets=state.extras.redPackets.packets||[];
 $('redList').innerHTML=packets.length?packets.map(p=>{
  const claimedCount=+p.claimedCount||0,count=+p.count||1;
  const pct=Math.min(100,claimedCount/count*100);
  const canClaim=!p.claimedByMe&&claimedCount<count&&String(p.status).toLowerCase()==='active';
  return '<div class="card red-card"><span class="tag">DEMO</span><h3>🧧 '+
   fmtNum(p.total,2)+' USDT</h3><p class="muted small">'+esc(p.message||'')+'<br>'+
   t('claimedProgress')+': '+claimedCount+' / '+count+' · '+
   fmtNum(p.claimedAmount||0,2)+' / '+fmtNum(p.total,2)+' USDT · '+
   t('remaining')+': '+fmtNum(Math.max(0,(+p.total||0)-(+p.claimedAmount||0)),2)+' USDT</p>'+
   '<div class="progress"><div class="progress-fill" style="width:'+pct+'%"></div></div>'+
   '<p class="muted small">'+esc(p.code||p.id||'')+' · '+esc(statusLabel(p.status))+'</p>'+
   (canClaim?'<button type="button" class="yellow-btn wide" data-claim-red="'+esc(p.code||p.id)+'">'+
    t('claim')+' (DEMO)</button>':'')+'</div>';}).join('')
  :'<p class="muted small">'+t('noRedPackets')+'</p>';
 document.querySelectorAll('[data-claim-red]').forEach(b=>b.onclick=()=>claimRedPacket(b.dataset.claimRed));}
async function createRedPacket(){const total=parseFloat($('redTotal').value);
 const count=Math.max(1,Math.round(parseFloat($('redCount').value)||1));
 const message=$('redMessage').value.trim();
 if(!total||total<=0)return toast(t('enterAmount'));
 if(total>(state.wallet.USDT||0)+1e-9)return toast(t('insufficient')+' (USDT)');
 const ok=await extrasWrite('createRedPacket',{total,count,message,demo:true},()=>{
  if(!debit('USDT',total))return false;
  state.extras.redPackets.packets.unshift({id:uid('red'),code:'RED-'+Date.now().toString(36).toUpperCase(),
   total,count,claimedCount:0,claimedAmount:0,message,status:'active',claimedByMe:false,
   created_at:Date.now()});return true;},t('redCreated'));
 if(ok){$('redTotal').value='';$('redMessage').value='';}}
async function claimRedPacket(key){const p=findBy(state.extras.redPackets.packets,key);if(!p)return;
 if(p.claimedByMe||(+p.claimedCount||0)>=(+p.count||1))return toast(t('alreadyClaimed'));
 await extrasWrite('claimRedPacket',{id:p.id,code:p.code,demo:true},()=>{
  const left=Math.max(0,(+p.total||0)-(+p.claimedAmount||0));
  const slots=Math.max(1,(+p.count||1)-(+p.claimedCount||0));
  const share=slots===1?left:+(left/slots*(0.6+Math.random()*0.8)).toFixed(2);
  credit('USDT',share);p.claimedAmount=+( (+p.claimedAmount||0)+share).toFixed(2);
  p.claimedCount=(+p.claimedCount||0)+1;p.claimedByMe=true;p.myShare=share;
  if(p.claimedCount>=(+p.count||1))p.status='completed';return true;},t('redClaimed'));}

// ----- square -----
function renderSquare(){if(!$('squareFeed'))return;
 const following=state.extras.square.following||[];
 const posts=state.extras.square.posts||[];
 $('squareFeed').innerHTML=posts.length?posts.map(p=>{
  const isFollowing=following.includes(p.author);
  return '<div class="card square-post"><div class="square-head"><strong>'+esc(p.author||'')+
   '</strong><span class="tag">DEMO</span><span class="muted small">'+
   (p.created_at?fmtTime(p.created_at):'')+'</span>'+
   '<button type="button" class="ghost-btn small-btn" data-follow-square="'+esc(p.author||'')+'">'+
   t(isFollowing?'following':'follow')+'</button></div>'+
   '<p>'+esc(p.text||p.content||'')+'</p>'+
   '<button type="button" class="ghost-btn small-btn'+(p.likedByMe?' liked':'')+
   '" data-like-square="'+esc(p.code||p.id)+'">♥ '+t('like')+' · '+fmtNum(p.likes||0,0)+'</button></div>';}).join('')
  :'<p class="muted small">'+t('noPosts')+'</p>';
 document.querySelectorAll('[data-like-square]').forEach(b=>b.onclick=()=>likeSquarePost(b.dataset.likeSquare));
 document.querySelectorAll('[data-follow-square]').forEach(b=>b.onclick=()=>followSquareUser(b.dataset.followSquare));}
async function createSquarePost(){const text=$('squareText').value.trim();if(!text)return;
 const ok=await extrasWrite('createSquarePost',{text,author:'You (DEMO)',demo:true},()=>{
  state.extras.square.posts.unshift({id:uid('sq'),code:'SQ-'+Date.now().toString(36).toUpperCase(),
   author:'You (DEMO)',text,likes:0,likedByMe:false,created_at:Date.now()});return true;},
  t('postCreated'));
 if(ok)$('squareText').value='';}
async function likeSquarePost(key){const p=findBy(state.extras.square.posts,key);if(!p)return;
 await extrasWrite('likeSquarePost',{id:p.id,code:p.code,demo:true},()=>{
  p.likedByMe=!p.likedByMe;p.likes=Math.max(0,(+p.likes||0)+(p.likedByMe?1:-1));return true;},
  t('like'));}
async function followSquareUser(author){if(!author)return;
 await extrasWrite('followSquareUser',{author,demo:true},()=>{
  const f=state.extras.square.following;const i=f.indexOf(author);
  if(i>=0)f.splice(i,1);else f.push(author);return true;},t('following'));}

// ----- announcements -----
function annUnreadCount(){const a=state.extras&&state.extras.announcements;
 if(!a)return 0;const items=a.items||[];
 return items.some(x=>x&&'read' in x)?items.filter(x=>x&&!x.read).length:(+a.unread||0);}
function updateAnnBadge(){const badge=$('annUnreadBadge');if(!badge)return;
 const n=annUnreadCount();badge.textContent=n;badge.classList.toggle('hidden',!n);}
function renderAnnouncements(){updateAnnBadge();if(!$('annList'))return;
 const cat=$('annCategory')?$('annCategory').value:'all';
 const items=(state.extras.announcements.items||[])
  .filter(a=>cat==='all'||String(a.category||'system')===cat);
 $('annList').innerHTML=items.length?items.map(a=>
  '<div class="panel ann-item'+(a.read?'':' unread')+'"><div class="square-head">'+
  '<span class="tag">'+esc(t('cat'+String(a.category||'system')[0].toUpperCase()+
   String(a.category||'system').slice(1)))+'</span>'+
  '<span class="tag">DEMO</span><span class="muted small">'+
  (a.created_at?fmtTime(a.created_at):'')+'</span>'+
  '<span class="'+(a.read?'muted':'up')+' small"><strong>'+
  t(a.read?'read':'unread')+'</strong></span></div>'+
  '<h3>'+esc(a.title||'')+'</h3><p class="muted">'+esc(a.body||a.content||'')+'</p>'+
  (a.read?'':'<button type="button" class="ghost-btn small-btn" data-read-ann="'+
   esc(a.code||a.id)+'">'+t('markRead')+'</button>')+'</div>').join('')
  :'<p class="muted small">'+t('noAnnouncements')+'</p>';
 document.querySelectorAll('[data-read-ann]').forEach(b=>b.onclick=()=>markAnnouncementRead(b.dataset.readAnn));}
async function markAnnouncementRead(key){const a=findBy(state.extras.announcements.items,key);if(!a)return;
 await extrasWrite('markAnnouncementRead',{id:a.id,code:a.code,demo:true},()=>{
  a.read=true;state.extras.announcements.unread=annUnreadCount();return true;},
  t('announcementRead'));updateAnnBadge();}


// ----- tools+: market overview, risk calculator, airdrops, support, address book (all DEMO) -----
function localMarketOverview(){
 const list=(state.markets||[]).filter(m=>m&&isFinite(+m.price));
 const totalVol=list.reduce((a,m)=>a+(+m.volume24h||0),0);
 const slim=m=>({symbol:m.symbol,base:m.base,price:m.price,change24h:m.change24h,
  volumeSharePct:totalVol?Math.round((+m.volume24h||0)/totalVol*10000)/100:0});
 return{pairs:list.length,gainers:list.filter(m=>+m.change24h>0).length,
  losers:list.filter(m=>+m.change24h<0).length,
  avgChange24h:list.length?Math.round(list.reduce((a,m)=>a+(+m.change24h||0),0)/list.length*1000)/1000:0,
  heatmap:[...list].sort((a,b)=>(+b.volume24h||0)-(+a.volume24h||0)).map(slim)};}
function renderToolsPlus(){
 const ov=(state.extras&&state.extras.marketOverview)||localMarketOverview();
 if($('overviewStats'))$('overviewStats').innerHTML=
  '<p>'+esc(t('gainersCount'))+': <b class="up">'+esc(ov.gainers)+'</b> · '+esc(t('losersCount'))+
  ': <b class="down">'+esc(ov.losers)+'</b> · '+esc(t('avgChange'))+': <b>'+esc(signed(ov.avgChange24h))+'%</b></p>';
 if($('overviewHeatmap'))$('overviewHeatmap').innerHTML=(ov.heatmap||[]).map(m=>
  '<span class="tag" title="'+esc(m.symbol)+'">'+esc(m.base||m.symbol)+' '+
  '<b class="'+(+m.change24h>=0?'up':'down')+'">'+esc(signed(m.change24h))+'%</b> · '+
  esc(m.volumeSharePct)+'% '+esc(t('volumeShare'))+'</span>').join(' ');
 const drops=(state.extras.airdrops&&state.extras.airdrops.items)||[];
 if($('airdropList')){$('airdropList').innerHTML=drops.length?drops.map(a=>{
   const claimable=a.claimable!=null?a.claimable:(a.status==='available');
   return '<div class="panel"><span class="tag">DEMO</span> <b>'+esc(a.name)+'</b>'+
   '<p class="muted small">'+esc(a.description||'')+'<br>'+esc(a.task||'')+'</p>'+
   '<p><b>'+esc(fmtQty(a.rewardAmount))+' '+esc(a.asset)+'</b> · '+esc(statusLabel(a.status))+'</p>'+
   (claimable?'<button type="button" class="yellow-btn small-btn" data-claim-airdrop="'+esc(a.code||a.id)+'">'+
     esc(t('claim'))+'</button>':'')+'</div>';}).join('')
  :'<p class="muted small">'+esc(t('noAirdrops'))+'</p>';
  document.querySelectorAll('[data-claim-airdrop]').forEach(b=>b.onclick=()=>claimAirdrop(b.dataset.claimAirdrop));}
 const tickets=(state.extras.support&&state.extras.support.tickets)||[];
 if($('supportList')){$('supportList').innerHTML=tickets.length?tickets.map(x=>
  '<div class="panel"><span class="tag">'+esc(x.category||'other')+'</span> <b>'+esc(x.subject)+'</b> '+
  '<span class="tag">'+esc(statusLabel(x.status))+'</span><p class="muted small">'+esc(x.message||'')+'</p>'+
  (x.reply?'<p class="small">'+esc(x.reply)+'</p>':'')+
  (x.status!=='closed'?'<button type="button" class="ghost-btn small-btn" data-close-ticket="'+
    esc(x.code||x.id)+'">'+esc(t('closeTicket'))+'</button>':'')+'</div>').join('')
  :'<p class="muted small">'+esc(t('noTickets'))+'</p>';
  document.querySelectorAll('[data-close-ticket]').forEach(b=>b.onclick=()=>closeTicket(b.dataset.closeTicket));}
 const addrs=((state.extras.addressBook&&state.extras.addressBook.addresses)||[])
  .filter(a=>a.status!=='removed');
 if($('addressList')){$('addressList').innerHTML=addrs.length?addrs.map(a=>
  '<div class="panel"><b>'+esc(a.label)+'</b> <span class="tag">'+esc(a.asset)+' · '+esc(a.network||'DEMO')+
  '</span><p class="muted small">'+esc(a.address)+'</p>'+
  '<button type="button" class="ghost-btn small-btn" data-remove-address="'+esc(a.code||a.id)+'">'+
  esc(t('cancel'))+'</button></div>').join('')
  :'<p class="muted small">'+esc(t('noAddresses'))+'</p>';
  document.querySelectorAll('[data-remove-address]').forEach(b=>b.onclick=()=>removeAddress(b.dataset.removeAddress));}
 renderAllocation();renderJournal();renderDcaPlans();renderScreener();renderAlgoOrders();}

function localScreener(sort){
 const rows=(state.markets||[]).filter(m=>m&&isFinite(+m.price)).map(m=>{
  const range=+m.price?Math.abs((+m.high24h||+m.price)-(+m.low24h||+m.price))/+m.price*100:0;
  return{base:m.base,symbol:m.symbol,price:m.price,change24h:m.change24h,change7d:m.change7d,volume24h:m.volume24h,
   momentumScore:Math.round(((+m.change1h||0)*2+(+m.change24h||0)+(+m.change7d||0)/3)*1000)/1000,
   volatilityScore:Math.round((range+Math.abs(+m.change24h||0))*1000)/1000};});
 const key={momentum:'momentumScore',volatility:'volatilityScore',volume:'volume24h',change7d:'change7d'}[sort]||'momentumScore';
 return{rows:rows.sort((a,b)=>(+b[key]||0)-(+a[key]||0)).slice(0,8)};}
function renderScreener(){
 const sort=$('screenerSort')?$('screenerSort').value:'momentum';
 const sc=(sort==='momentum'&&state.extras.screener&&state.extras.screener.rows)?state.extras.screener:localScreener(sort);
 if($('screenerList'))$('screenerList').innerHTML=(sc.rows||[]).slice(0,8).map(r=>
  '<p><span class="tag">DEMO</span> <b>'+esc(r.base||r.symbol)+'</b> <b class="'+(+r.change24h>=0?'up':'down')+'">'+
  esc(signed(r.change24h))+'%</b> · '+esc(t('momentum'))+' '+esc(r.momentumScore)+' · '+esc(t('volatility'))+' '+esc(r.volatilityScore)+'</p>').join('');
 const corr=state.extras.correlation;
 if($('correlationList'))$('correlationList').innerHTML=corr&&corr.pairs?
  corr.pairs.slice(0,6).map(p=>'<p><span class="tag">'+esc(p.pair)+'</span> <b>'+esc(p.correlation)+'</b></p>').join('')+
  '<p class="muted small">'+esc(corr.note||'')+'</p>':'<p class="muted small">BTC · ETH · BNB · SOL · XRP (DEMO)</p>';}
function renderAlgoOrders(){
 const orders=(state.extras.algoOrders&&state.extras.algoOrders.orders)||[];
 if(!$('algoList'))return;
 $('algoList').innerHTML=orders.length?orders.map(o=>{
  const due=o.due||(o.status==='active'&&o.nextRunAt&&new Date(o.nextRunAt).getTime()<=Date.now());
  const pct=o.slices?Math.round((+o.executedSlices||0)/o.slices*1000)/10:0;
  return '<div class="panel"><span class="tag">DEMO TWAP</span> <b>'+esc(o.asset)+'</b> '+esc(o.side)+' '+
   esc(fmtNum(o.totalUsdt,2))+' USDT · '+esc(o.executedSlices||0)+'/'+esc(o.slices)+' '+esc(t('slices'))+' ('+esc(pct)+'%) · '+
   esc(statusLabel(o.status))+(due?' · <b class="up">'+esc(t('due'))+'</b>':'')+
   '<p class="muted small">'+esc(t('executed'))+': '+esc(fmtNum(o.executedUsdt,2))+' USDT · '+esc(fmtQty(o.executedQty))+' '+esc(o.asset)+
   (o.avgPrice?' · '+esc(t('avgPrice'))+': '+esc(fmtNum(o.avgPrice,2)):'')+' · '+esc(o.intervalMins)+'m</p>'+
   (o.status==='active'?'<button type="button" class="yellow-btn small-btn" data-run-algo="'+esc(o.code||o.id)+'">'+esc(t('runNow'))+'</button> '+
    '<button type="button" class="ghost-btn small-btn" data-cancel-algo="'+esc(o.code||o.id)+'">'+esc(t('cancel'))+'</button>':'')+'</div>';}).join('')
  :'<p class="muted small">'+esc(t('noAlgo'))+'</p>';
 document.querySelectorAll('[data-run-algo]').forEach(b=>b.onclick=()=>runAlgoSlice(b.dataset.runAlgo));
 document.querySelectorAll('[data-cancel-algo]').forEach(b=>b.onclick=()=>cancelAlgoOrder(b.dataset.cancelAlgo));}
async function runAlgoSlice(key){const o=findBy(state.extras.algoOrders.orders,key);if(!o)return;
 await extrasWrite('runAlgoSlice',{id:o.id,code:o.code,demo:true},()=>{
  const price=priceOf(o.asset);if(!(price>0))return false;
  const remaining=o.slices-(+o.executedSlices||0);if(remaining<=0)return false;
  const sliceUsdt=remaining===1?o.totalUsdt-(+o.executedUsdt||0):o.totalUsdt/o.slices;
  const qty=sliceUsdt/price;
  if(o.side==='buy'){if(!debit('USDT',sliceUsdt))return false;credit(o.asset,qty);}
  else{if(!debit(o.asset,qty))return false;credit('USDT',sliceUsdt);}
  o.executedSlices=(+o.executedSlices||0)+1;o.executedUsdt=(+o.executedUsdt||0)+sliceUsdt;
  o.executedQty=(+o.executedQty||0)+qty;o.avgPrice=o.executedUsdt/o.executedQty;
  o.status=o.executedSlices>=o.slices?'completed':'active';
  o.nextRunAt=o.status==='active'?Date.now()+(+o.intervalMins||60)*60000:null;o.due=false;return true;},
  t('algoRan'));}
async function cancelAlgoOrder(key){const o=findBy(state.extras.algoOrders.orders,key);if(!o)return;
 await extrasWrite('cancelAlgoOrder',{id:o.id,code:o.code,demo:true},()=>{o.status='cancelled';o.due=false;return true;},t('algoCancelled'));}
function localAllocation(){
 const rows=Object.entries(state.wallet||{}).map(([asset,bal])=>({asset,total:+bal||0,priceUsd:priceOf(asset),valueUsd:(+bal||0)*priceOf(asset)})).filter(r=>r.valueUsd>0);
 const total=rows.reduce((s,r)=>s+r.valueUsd,0);
 rows.forEach(r=>r.weightPct=total?Math.round(r.valueUsd/total*10000)/100:0);
 rows.sort((a,b)=>b.valueUsd-a.valueUsd);
 const hhi=rows.reduce((s,r)=>s+(r.weightPct/100)**2,0);
 return{totalUsd:total,holdings:rows,stablecoinPct:(rows.find(r=>r.asset==='USDT')||{}).weightPct||0,
  concentration:hhi>=0.5?'high':hhi>=0.25?'medium':'low',concentrationHhi:Math.round(hhi*10000)/10000};}
function renderAllocation(){
 const a=(state.extras&&state.extras.allocation)||localAllocation();
 if($('allocationList'))$('allocationList').innerHTML=
  '<p>'+esc(t('concentration'))+': <b>'+esc(a.concentration)+'</b> (HHI '+esc(a.concentrationHhi)+') · '+
  esc(t('stablecoin'))+': <b>'+esc(a.stablecoinPct)+'%</b> · $'+esc(fmtNum(a.totalUsd,2))+'</p>'+
  (a.holdings||[]).map(h=>'<p><span class="tag">'+esc(h.asset)+'</span> <b>'+esc(h.weightPct)+'%</b> · $'+esc(fmtNum(h.valueUsd,2))+'</p>').join('');}
function renderJournal(){
 const entries=(state.extras.tradeJournal&&state.extras.tradeJournal.entries)||[];
 const closed=entries.filter(e=>e.status==='closed'&&e.pnlUsdt!=null);
 const wr=closed.length?Math.round(closed.filter(e=>+e.pnlUsdt>0).length/closed.length*1000)/10:null;
 if($('journalList'))$('journalList').innerHTML=
  (wr!=null?'<p>'+esc(t('winRate'))+': <b>'+esc(wr)+'%</b> · PnL <b>'+esc(signed(closed.reduce((s,e)=>s+(+e.pnlUsdt||0),0)))+' USDT</b></p>':'')+
  (entries.length?entries.map(e=>'<div class="panel"><span class="tag">DEMO</span> <b>'+esc(e.symbol)+'</b> '+esc(e.side||'')+
   ' · ★'+esc(e.rating||'-')+' · '+esc(statusLabel(e.status))+(e.pnlUsdt!=null?' · <b>'+esc(signed(+e.pnlUsdt))+' USDT</b>':'')+
   '<p class="muted small">'+esc(e.setup||'')+(e.thesis?' — '+esc(e.thesis):'')+(e.emotion?' · '+esc(e.emotion):'')+
   (e.lesson?'<br>'+esc(e.lesson):'')+'</p></div>').join('')
  :'<p class="muted small">'+esc(t('noJournal'))+'</p>');}
function renderDcaPlans(){
 const plans=(state.extras.dcaPlans&&state.extras.dcaPlans.plans)||[];
 if($('dcaPlanList')){$('dcaPlanList').innerHTML=plans.length?plans.map(pl=>{
   const due=pl.due||(pl.status==='active'&&pl.nextRunAt&&new Date(pl.nextRunAt).getTime()<=Date.now());
   return '<div class="panel"><span class="tag">DEMO</span> <b>'+esc(pl.asset)+'</b> '+esc(fmtNum(pl.amountUsdt,2))+' USDT / '+esc(pl.frequency)+
   ' · '+esc(statusLabel(pl.status))+(due?' · <b class="up">'+esc(t('due'))+'</b>':'')+
   '<p class="muted small">'+esc(t('invested'))+': '+esc(fmtNum(pl.totalInvested,2))+' USDT · '+esc(t('acquired'))+': '+esc(fmtQty(pl.totalAcquired))+' '+esc(pl.asset)+
   (pl.avgPrice?' · '+esc(t('avgPrice'))+': '+esc(fmtNum(pl.avgPrice,2)):'')+
   '<br>'+esc(t('nextRun'))+': '+esc(pl.nextRunAt?fmtTime(pl.nextRunAt):'-')+' · runs '+esc(pl.runs||0)+'</p>'+
   (pl.status==='active'?'<button type="button" class="yellow-btn small-btn" data-run-dca="'+esc(pl.code||pl.id)+'">'+esc(t('runNow'))+'</button> ':'')+
   '<button type="button" class="ghost-btn small-btn" data-toggle-dca="'+esc(pl.code||pl.id)+'">'+esc(t(pl.status==='active'?'pause':'resume'))+'</button></div>';}).join('')
  :'<p class="muted small">'+esc(t('noDcaPlans'))+'</p>';
  document.querySelectorAll('[data-run-dca]').forEach(b=>b.onclick=()=>runDcaPlan(b.dataset.runDca));
  document.querySelectorAll('[data-toggle-dca]').forEach(b=>b.onclick=()=>toggleDcaPlan(b.dataset.toggleDca));}}
async function runDcaPlan(key){const pl=findBy(state.extras.dcaPlans.plans,key);if(!pl)return;
 await extrasWrite('runDcaPlan',{id:pl.id,code:pl.code,demo:true},()=>{
  const price=priceOf(pl.asset);if(!(price>0)||!debit('USDT',+pl.amountUsdt))return false;
  const qty=+pl.amountUsdt/price;credit(pl.asset,qty);
  pl.runs=(+pl.runs||0)+1;pl.totalInvested=(+pl.totalInvested||0)+(+pl.amountUsdt);
  pl.totalAcquired=(+pl.totalAcquired||0)+qty;pl.avgPrice=pl.totalInvested/pl.totalAcquired;
  pl.lastRunAt=Date.now();pl.nextRunAt=Date.now()+({daily:1,weekly:7,monthly:30}[pl.frequency]||7)*86400000;pl.due=false;return true;},
  t('dcaRan'));}
async function toggleDcaPlan(key){const pl=findBy(state.extras.dcaPlans.plans,key);if(!pl)return;
 const next=pl.status==='active'?'paused':'active';
 await extrasWrite('updateDcaPlan',{id:pl.id,code:pl.code,status:next,demo:true},()=>{pl.status=next;return true;},t(next==='paused'?'pause':'resume'));}

async function claimAirdrop(key){const a=findBy(state.extras.airdrops.items,key);if(!a)return;
 await extrasWrite('claimAirdrop',{id:a.id,code:a.code,demo:true},()=>{
  if(a.status==='claimed')return false;
  a.status='claimed';a.claimable=false;credit(a.asset,+a.rewardAmount||0);return true;},
  t('airdropClaimed'));}
async function closeTicket(key){const x=findBy(state.extras.support.tickets,key);if(!x)return;
 await extrasWrite('updateSupportTicket',{id:x.id,code:x.code,status:'closed',demo:true},()=>{
  x.status='closed';return true;},t('closeTicket'));}
async function removeAddress(key){const a=findBy(state.extras.addressBook.addresses,key);if(!a)return;
 await extrasWrite('removeAddress',{id:a.id,code:a.code,demo:true},()=>{
  a.status='removed';return true;},t('addressRemoved'));}
function localRiskCalc(input){
 const entry=+input.entryPrice,stop=+input.stopPrice,target=+input.targetPrice||null;
 const account=+input.accountSize||10000,riskPct=+input.riskPct||1;
 const lev=Math.min(125,Math.max(1,+input.leverage||1)),side=input.side==='short'?'short':'long';
 if(!(entry>0)||!(stop>0)||entry===stop)return null;
 if(side==='long'&&stop>entry)return null;
 if(side==='short'&&stop<entry)return null;
 const riskAmount=account*riskPct/100,perUnit=Math.abs(entry-stop);
 const quantity=riskAmount/perUnit,notional=quantity*entry;
 const reward=target>0?quantity*Math.abs(target-entry):null;
 return{side,entryPrice:entry,stopPrice:stop,riskAmount,quantity,notionalUsdt:notional,
  marginRequired:notional/lev,leverage:lev,
  liquidationPrice:side==='long'?entry*(1-0.9/lev):entry*(1+0.9/lev),
  rewardAmount:reward,riskRewardRatio:reward==null?null:reward/riskAmount,
  estimatedFeeUsdt:notional*0.001};}
function renderRiskResult(r){
 if(!$('riskResult'))return;
 if(!r){$('riskResult').innerHTML='<p class="muted small">'+esc(t('enterValid'))+'</p>';return;}
 const row=(label,val)=>'<p>'+esc(label)+': <b>'+esc(val)+'</b></p>';
 $('riskResult').innerHTML=
  row(t('riskAmount'),fmtNum(r.riskAmount,2))+
  row(t('positionSize'),fmtQty(r.quantity))+
  row(t('notional'),fmtNum(r.notionalUsdt,2))+
  row(t('marginRequired'),fmtNum(r.marginRequired,2))+
  row(t('liquidationPrice'),fmtNum(r.liquidationPrice,2))+
  (r.rewardAmount!=null?row(t('rewardAmount'),fmtNum(r.rewardAmount,2)):'')+
  (r.riskRewardRatio!=null?row(t('riskReward'),'1 : '+fmtNum(r.riskRewardRatio,2)):'')+
  row(t('estFee'),fmtNum(r.estimatedFeeUsdt,2));}
function bindToolsPlus(){const on=(id,ev,fn)=>{const el=$(id);if(el)el[ev]=fn;};
 on('riskForm','onsubmit',async e=>{e.preventDefault();
  const input={side:$('riskSide').value,entryPrice:+$('riskEntry').value,stopPrice:+$('riskStop').value,
   targetPrice:+$('riskTarget').value||null,accountSize:+$('riskAccount').value,
   riskPct:+$('riskPct').value,leverage:+$('riskLeverage').value};
  try{const d=await api('riskCalc',input);renderRiskResult(d&&d.risk);}
  catch(err){renderRiskResult(localRiskCalc(input));}});
 on('supportForm','onsubmit',async e=>{e.preventDefault();
  const body={category:$('supportCategory').value,subject:$('supportSubject').value.trim(),
   message:$('supportMessage').value.trim(),demo:true};
  if(!body.subject||!body.message)return toast(t('enterValid'));
  await extrasWrite('createSupportTicket',body,()=>{
   state.extras.support.tickets.unshift({id:uid('sup'),code:uid('SUP'),...body,status:'open',
    reply:null,created_at:Date.now()});return true;},t('ticketCreated'));
  $('supportSubject').value='';$('supportMessage').value='';});
 on('addressForm','onsubmit',async e=>{e.preventDefault();
  const body={label:$('addrLabel').value.trim(),asset:$('addrAsset').value,
   network:$('addrNetwork').value.trim()||'DEMO',address:$('addrAddress').value.trim(),demo:true};
  if(!body.label||!body.address)return toast(t('enterValid'));
  await extrasWrite('addAddress',body,()=>{
   if(state.extras.addressBook.addresses.some(a=>a.status!=='removed'&&a.address===body.address&&a.asset===body.asset))return false;
   state.extras.addressBook.addresses.unshift({id:uid('addr'),code:uid('ADDR'),...body,
    status:'whitelisted',created_at:Date.now()});return true;},t('addressAdded'));
  $('addrLabel').value='';$('addrAddress').value='';});
 on('rebalanceForm','onsubmit',async e=>{e.preventDefault();
  const targets={BTC:+$('rbBtc').value||0,ETH:+$('rbEth').value||0,USDT:+$('rbUsdt').value||0};
  if(Math.abs(targets.BTC+targets.ETH+targets.USDT-100)>0.01)return toast(t('targetsSum'));
  const show=r=>{if($('rebalanceResult'))$('rebalanceResult').innerHTML=(r.moves||[]).map(m=>
   '<p><span class="tag">'+esc(m.asset)+'</span> '+esc(m.currentPct)+'% → '+esc(m.targetPct)+'% · <b>'+esc(m.action)+'</b> '+esc(fmtNum(Math.abs(m.deltaUsd),2))+' USDT</p>').join('');};
  try{const d=await api('planRebalance',{targets});show(d.rebalance);}
  catch(err){const a=localAllocation();const by={};(a.holdings||[]).forEach(h=>by[h.asset]=h);
   show({moves:Object.keys(targets).map(asset=>{const cur=by[asset]||{valueUsd:0,weightPct:0};
    const delta=a.totalUsd*targets[asset]/100-cur.valueUsd;
    return{asset,currentPct:cur.weightPct,targetPct:targets[asset],deltaUsd:delta,action:Math.abs(delta)<1?'hold':delta>0?'buy':'sell'};})});}});
 on('journalForm','onsubmit',async e=>{e.preventDefault();
  const pnl=$('jrnPnl').value;
  const body={symbol:$('jrnSymbol').value,side:'long',setup:$('jrnSetup').value.trim(),
   thesis:$('jrnThesis').value.trim(),emotion:$('jrnEmotion').value.trim()||'calm',
   rating:+$('jrnRating').value||3,pnlUsdt:pnl===''?null:+pnl,status:pnl===''?'open':'closed',demo:true};
  await extrasWrite('addJournalEntry',body,()=>{
   state.extras.tradeJournal.entries.unshift({id:uid('jrn'),code:uid('JRN'),...body,created_at:Date.now()});return true;},
   t('journalAdded'));
  $('jrnSetup').value='';$('jrnThesis').value='';$('jrnPnl').value='';});
 on('dcaPlanForm','onsubmit',async e=>{e.preventDefault();
  const body={asset:$('dcaAsset').value,amountUsdt:+$('dcaAmount').value,frequency:$('dcaFrequency').value,demo:true};
  if(!(body.amountUsdt>0))return toast(t('enterValid'));
  await extrasWrite('createDcaPlan',body,()=>{
   state.extras.dcaPlans.plans.unshift({id:uid('dca'),code:uid('DCA'),symbol:body.asset+'USDT',...body,
    status:'active',nextRunAt:Date.now(),runs:0,totalInvested:0,totalAcquired:0,avgPrice:null,due:true});return true;},
   t('dcaCreated'));});
 on('screenerSort','onchange',renderScreener);
 on('stressForm','onsubmit',async e=>{e.preventDefault();
  const show=r=>{if($('stressResult'))$('stressResult').innerHTML=(r.scenarios||[]).map(sc=>
   '<p><b>'+esc(sc.name)+'</b>: $'+esc(fmtNum(sc.totalUsd,2))+' · <b class="'+(sc.changeUsd>=0?'up':'down')+'">'+
   esc(signed(sc.changePct))+'%</b> ('+esc(signed(sc.changeUsd))+' USDT)</p>').join('');};
  try{const d=await api('stressTest',{});show(d.stressTest);}
  catch(err){const a=localAllocation();const nonStable=a.totalUsd*(100-(a.stablecoinPct||0))/100;
   const stable=a.totalUsd-nonStable;
   show({scenarios:[['Mild dip -10%',-10],['Crash -30%',-30],['Severe crash -50%',-50],['Rally +25%',25]].map(([name,pct])=>{
    const total=stable+nonStable*(1+pct/100);
    return{name,totalUsd:total,changeUsd:total-a.totalUsd,changePct:a.totalUsd?(total-a.totalUsd)/a.totalUsd*100:0};})});}});
 on('algoForm','onsubmit',async e=>{e.preventDefault();
  const body={asset:$('algoAsset').value,side:$('algoSide').value,totalUsdt:+$('algoTotal').value,
   slices:+$('algoSlices').value,intervalMins:+$('algoInterval').value,demo:true};
  if(!(body.totalUsdt>0)||!(body.slices>=2&&body.slices<=50))return toast(t('enterValid'));
  await extrasWrite('createAlgoOrder',body,()=>{
   state.extras.algoOrders.orders.unshift({id:uid('algo'),code:uid('ALGO'),symbol:body.asset+'USDT',...body,
    algoType:'twap',executedSlices:0,executedUsdt:0,executedQty:0,avgPrice:null,status:'active',nextRunAt:Date.now(),due:true});return true;},
   t('algoCreated'));});
 on('indicatorsForm','onsubmit',async e=>{e.preventDefault();
  try{const d=await api('indicators',{symbol:$('indSymbol').value,interval:$('indInterval').value});
   const i=d.indicators;
   $('indicatorsResult').innerHTML='<p><span class="tag">DEMO</span> <b>'+esc(d.symbol)+'</b> '+esc(d.interval)+
    ' · RSI14 <b>'+esc(i.rsi14)+'</b> ('+esc(i.rsiZone)+') · '+esc(i.trend)+'</p>'+
    '<p class="muted small">SMA20 '+esc(fmtNum(i.sma20,2))+' · SMA50 '+esc(i.sma50==null?'-':fmtNum(i.sma50,2))+
    ' · EMA12 '+esc(fmtNum(i.ema12,2))+' · MACD '+esc(fmtNum(i.macd,4))+'<br>'+esc(i.note)+'</p>';}
  catch(err){$('indicatorsResult').innerHTML='<p class="muted small">'+esc(err.message)+'</p>';}});
 on('tradeCostForm','onsubmit',async e=>{e.preventDefault();
  try{const d=await api('tradeCost',{symbol:$('tcSymbol').value,side:$('tcSide').value,amountUsdt:+$('tcAmount').value});
   const x=d.estimate;
   $('tradeCostResult').innerHTML='<p><span class="tag">DEMO</span> '+esc(x.side)+' '+esc(fmtNum(x.filledUsdt,2))+' USDT'+
    ' · '+esc(t('avgPriceLabel'))+' <b>'+esc(fmtNum(x.avgPrice,2))+'</b> · '+esc(t('slippage'))+' '+esc(x.slippagePct)+'%'+
    ' · '+esc(t('estFee'))+' '+esc(fmtNum(x.estimatedFeeUsdt,2))+'</p>'+
    '<p class="muted small">'+esc(x.note)+'</p>';}
  catch(err){$('tradeCostResult').innerHTML='<p class="muted small">'+esc(err.message)+'</p>';}});
 on('exitPlanForm','onsubmit',async e=>{e.preventDefault();
  const targets=$('exitTargets').value.split(',').map(v=>+v.trim()).filter(v=>v>0);
  try{const d=await api('exitPlan',{entryPrice:+$('exitEntry').value,quantity:+$('exitQty').value,
    stopPct:+$('exitStop').value,targetPcts:targets});
   const x=d.exitPlan;
   $('exitPlanResult').innerHTML='<p><span class="tag">DEMO</span> Stop <b>'+esc(fmtNum(x.stopPrice,2))+'</b>'+
    ' · '+esc(t('maxLossLabel'))+' '+esc(fmtNum(x.maxLossUsdt,2))+'</p>'+
    x.levels.map(l=>'<p class="muted small">TP'+esc(l.level)+' +'+esc(l.targetPct)+'% @ '+esc(fmtNum(l.price,2))+
     ' · '+esc(fmtQty(l.quantity))+' · PnL '+esc(signed(l.pnlUsdt))+' USDT</p>').join('')+
    '<p class="muted small">'+esc(x.note)+'</p>';}
  catch(err){$('exitPlanResult').innerHTML='<p class="muted small">'+esc(err.message)+'</p>';}});}

// ----- extras 3 events -----
function bindExtras3(){const on=(id,ev,fn)=>{const el=$(id);if(el)el[ev]=fn;};
 on('advGridForm','onsubmit',e=>{e.preventDefault();createAdvBot('grid');});
 on('advDcaForm','onsubmit',e=>{e.preventDefault();createAdvBot('dca');});
 on('advGridSymbol','onchange',()=>{$('advLower').value='';$('advUpper').value='';renderAdvBots();});
 on('btSymbol','onchange',()=>{$('btLower').value='';$('btUpper').value='';renderAdvBots();});
 on('btRunBtn','onclick',runBacktest);
 on('fgForm','onsubmit',e=>{e.preventDefault();createFuturesGrid();});
 on('fgLeverage','oninput',renderFuturesGrid);
 on('fgSymbol','onchange',()=>{$('fgLower').value='';$('fgUpper').value='';renderFuturesGrid();});
 on('minerForm','onsubmit',e=>{e.preventDefault();addMiner();});
 on('miningClaimBtn','onclick',claimMining);
 on('otcForm','onsubmit',e=>{e.preventDefault();requestOtcQuote();});
 on('otcAcceptBtn','onclick',acceptOtcQuote);
 on('giftBuyForm','onsubmit',e=>{e.preventDefault();buyGiftCard();});
 on('giftRedeemForm','onsubmit',e=>{e.preventDefault();redeemGiftCard();});
 on('redForm','onsubmit',e=>{e.preventDefault();createRedPacket();});
 on('squareForm','onsubmit',e=>{e.preventDefault();createSquarePost();});
 on('annCategory','onchange',renderAnnouncements);bindToolsPlus();}

// ----- new extras events -----
function bindNewExtras(){
 const on=(id,ev,fn)=>{const el=$(id);if(el)el[ev]=fn;};
 on('optCallTab','onclick',()=>{state.optType='call';renderOptions();});
 on('optPutTab','onclick',()=>{state.optType='put';renderOptions();});
 on('optSymbol','onchange',()=>{const s=optSpot($('optSymbol').value);
  $('optStrike').value=String(+s.toPrecision(6)||'');$('optPremium').value='';renderOptions();});
 on('optExpiry','onchange',()=>{$('optPremium').value='';renderOptions();});
 ['optStrike','optPremium','optQty'].forEach(id=>on(id,'oninput',updateOptionsPreview));
 on('optBuyBtn','onclick',buyOption);
 on('marginLongTab','onclick',()=>{state.marginSide='long';renderMargin();});
 on('marginShortTab','onclick',()=>{state.marginSide='short';renderMargin();});
 on('marginLeverage','oninput',updateMarginPreview);
 on('marginAmount','oninput',updateMarginPreview);
 on('marginSymbol','onchange',updateMarginPreview);
 on('marginOpenBtn','onclick',openMargin);
 on('loanForm','onsubmit',e=>{e.preventDefault();borrowLoan();});
 ['loanCollateralAsset','loanBorrowAsset'].forEach(id=>on(id,'onchange',updateLoanPreview));
 ['loanCollateralAmount','loanBorrowAmount'].forEach(id=>on(id,'oninput',updateLoanPreview));
 on('payForm','onsubmit',e=>{e.preventDefault();payMerchant();});
 on('payAsset','onchange',renderPay);
 on('payFreezeBtn','onclick',()=>updateCard(!cardFrozen(payCard())));
 on('paySaveCardBtn','onclick',()=>updateCard(cardFrozen(payCard())));
 on('web3SendForm','onsubmit',e=>{e.preventDefault();web3Send();});
 on('web3ReceiveForm','onsubmit',e=>{e.preventDefault();web3Receive();});
 on('web3Asset','onchange',renderWeb3);
 on('apiKeyForm','onsubmit',e=>{e.preventDefault();createApiKey();});
 on('apiSecretCopy','onclick',()=>copyText($('apiSecretValue').textContent));
 on('apiSecretDismiss','onclick',()=>{$('apiSecretBox').classList.add('hidden');
  $('apiSecretValue').textContent='—';});
 on('subCreateForm','onsubmit',e=>{e.preventDefault();createSubAccount();});
 on('subTransferForm','onsubmit',e=>{e.preventDefault();transferSubAccount();});
 on('taxDownloadBtn','onclick',downloadTaxCsv);}

// ----- extras events -----
function bindExtras(){
 $('futLongTab').onclick=()=>{state.futSide='long';renderFutures();};
 $('futShortTab').onclick=()=>{state.futSide='short';renderFutures();};
 $('futLeverage').oninput=updateFuturesPreview;
 $('futMargin').oninput=updateFuturesPreview;
 $('futSymbol').onchange=updateFuturesPreview;
 $('futOpenBtn').onclick=openPosition;
 $('stakeForm').onsubmit=e=>{e.preventDefault();stake();};
 $('stakeAsset').onchange=renderEarn;
 $('p2pOfferForm').onsubmit=e=>{e.preventDefault();createP2POffer();};
 $('convFrom').onchange=()=>updateConvertQuote(true);
 $('convTo').onchange=()=>updateConvertQuote(true);
 $('convAmount').oninput=()=>updateConvertQuote(true);
 $('convSwap').onclick=()=>{const a=$('convFrom').value;
  $('convFrom').value=$('convTo').value;$('convTo').value=a;updateConvertQuote(true);};
 $('convBtn').onclick=doConvert;
 $('mintForm').onsubmit=e=>{e.preventDefault();mintNft();};
 $('botType').onchange=()=>{$('botParamLabel').textContent=
  t($('botType').value==='grid'?'grids':'intervalHours');};
 $('botParamLabel').textContent=t('grids');
 $('botForm').onsubmit=e=>{e.preventDefault();createBot();};
 $('inviteForm').onsubmit=e=>{e.preventDefault();inviteReferral();};
 $('refCodeForm').onsubmit=e=>{e.preventDefault();setReferralCode();};
 $('refCopyCode').onclick=()=>copyText($('refCode').textContent);
 $('refCopyLink').onclick=()=>copyText($('refLink').textContent);
 bindNewExtras();bindExtras3();}


// ---------- admin ----------
const SECTION_KEYS=['hero','markets','trade','portfolio','history','watchlist','alerts','news','futures','earn','p2p','convert','nft','launchpad','copy','bots','referral','options','margin','loans','pay','web3','academy','vip','apikeys','subaccounts','tax','advbots','futuresgrid','dual','sharkfin','mining','otc','giftcards','redpackets','square','announcements','toolsplus'];
function fillAdminForm(){const s=state.site;
 $('admSiteName').value=s.siteName;$('admLogoText').value=s.logoText;
 $('admHeroTitle').value=s.heroTitle;$('admHeroSubtitle').value=s.heroSubtitle;
 $('admAnnouncement').value=s.announcement;
 $('admColorAccent').value=s.colors.accent;$('admColorHeader').value=s.colors.header;
 $('admColorButton').value=s.colors.button;$('admColorBg').value=s.colors.background||s.colors.bg||'#0b0e11';
 $('admSections').innerHTML=SECTION_KEYS.map(k=>'<label><input type="checkbox" data-section="'+k+'"'+
  (s.sections[k]!==false?' checked':'')+'> '+esc(t(k==='hero'?'heroTitleLabel':'nav'+k[0].toUpperCase()+k.slice(1))||k)+'</label>').join('');
 $('adminForm').classList.toggle('hidden',!state.adminUnlocked);
 $('adminLogout').classList.toggle('hidden',!state.adminUnlocked);
 $('adminStatus').textContent=state.adminUnlocked?t('adminUnlocked'):t('adminLocked');}
async function adminLogin(pw){state.adminPw=pw;sessionStorage.setItem('lbx_admin_pw',pw);
 state.adminUnlocked=true;fillAdminForm();
 try{const d=await api('adminCheck',{});
  if(d&&(d.admin===false||d.ok===false))toast(t('wrongPw'));else toast(t('adminUnlocked'));
  if(d&&d.site){state.site=mergeSite(d.site);applySite();fillAdminForm();}
 }catch(e){toast(t('wrongPw'));}
 renderApiLog();}
async function saveSiteFromForm(){const sections={hero:true,markets:true,trade:true,portfolio:true,
  history:true,watchlist:true,alerts:true,news:true,futures:true,earn:true,p2p:true,convert:true,
  nft:true,launchpad:true,copy:true,bots:true,referral:true,options:true,margin:true,loans:true,
  pay:true,web3:true,academy:true,vip:true,apikeys:true,subaccounts:true,tax:true,
  advbots:true,futuresgrid:true,dual:true,sharkfin:true,mining:true,otc:true,giftcards:true,
  redpackets:true,square:true,announcements:true,...state.site.sections};
 document.querySelectorAll('[data-section]').forEach(c=>{sections[c.dataset.section]=c.checked;});
 const site=mergeSite({...state.site,siteName:$('admSiteName').value.trim()||DEFAULT_SITE.siteName,
  logoText:$('admLogoText').value.trim(),heroTitle:$('admHeroTitle').value.trim(),
  heroSubtitle:$('admHeroSubtitle').value.trim(),announcement:$('admAnnouncement').value.trim(),
  colors:{accent:$('admColorAccent').value,header:$('admColorHeader').value,
   button:$('admColorButton').value,background:$('admColorBg').value,bg:$('admColorBg').value},
  sections:{...sections,wallet:sections.portfolio}});
 state.site=site;applySite();drawChart();
 try{const d=await api('updateSite',{site});if(d&&d.site){state.site=mergeSite(d.site);applySite();}
  toast(t('adminSaved'));
 }catch(e){save('lbx_site',state.site);toast(t('adminSavedLocal'));}
 fillAdminForm();renderAll();}

// ---------- events ----------
function bind(){bindExtras();
 document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>showView(b.dataset.nav));
 document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>showView(b.dataset.goto));
 $('brandBtn').onclick=()=>showView('markets');
 $('walletBtn').onclick=()=>showView('portfolio');
 $('langToggle').onclick=()=>{lang=lang==='en'?'my':'en';localStorage.setItem('lbx_lang',lang);applyLang();fillAdminForm();};
 $('themeToggle').onclick=()=>{const cur=document.documentElement.dataset.theme;
  localStorage.setItem('lbx_theme',cur==='dark'?'light':'dark');applyTheme();drawChart();renderPortfolio();};
 $('marketSearch').oninput=renderMarkets;
 document.querySelectorAll('#marketFilters .chip').forEach(c=>c.onclick=()=>{
  state.marketFilter=c.dataset.filter;
  document.querySelectorAll('#marketFilters .chip').forEach(x=>x.classList.toggle('active',x===c));renderMarkets();});
 $('refreshMarkets').onclick=()=>loadMarkets();
 $('symbolSelect').onchange=e=>selectSymbol(e.target.value);
 document.querySelectorAll('#intervalRow .chip').forEach(c=>c.onclick=()=>{
  state.interval=c.dataset.interval;
  document.querySelectorAll('#intervalRow .chip').forEach(x=>x.classList.toggle('active',x===c));loadKlines();});
 $('tradeWatchBtn').onclick=()=>toggleWatch(state.symbol);
 $('tradeAlertBtn').onclick=()=>{showView('alerts');$('alertSymbol').value=state.symbol;
  $('alertPrice').value=fmtPrice(market().price).replace(/,/g,'');};
 $('buyTab').onclick=()=>{state.side='buy';renderOrderForm();};
 $('sellTab').onclick=()=>{state.side='sell';renderOrderForm();};
 document.querySelectorAll('#orderTypeRow .chip').forEach(c=>c.onclick=()=>{
  state.otype=c.dataset.otype;renderOrderForm(true);});
 $('orderAmount').oninput=()=>syncOrderInputs('amount');
 $('orderTotal').oninput=()=>syncOrderInputs('total');
 $('orderPrice').oninput=()=>syncOrderInputs('amount');
 document.querySelectorAll('#pctRow button').forEach(b=>b.onclick=()=>{const m=market();const pct=+b.dataset.pct/100;
  const px=state.otype==='limit'?(parseFloat($('orderPrice').value)||m.price):m.price;
  const amt=state.side==='buy'?(state.wallet.USDT||0)*pct/px:(state.wallet[m.base]||0)*pct;
  $('orderAmount').value=String(+amt.toFixed(8));syncOrderInputs('amount');});
 $('placeOrderBtn').onclick=placeOrder;
 const cv=$('chartCanvas');
 const hover=e=>{if(!state.klines.length)return;const r=cv.getBoundingClientRect();
  const px=(e.touches?e.touches[0].clientX:e.clientX)-r.left;
  const plotW=r.width-8-74;chartHover=Math.max(0,Math.min(state.klines.length-1,
   Math.floor((px-8)/plotW*state.klines.length)));drawChart();};
 cv.addEventListener('mousemove',hover);cv.addEventListener('touchmove',hover,{passive:true});
 cv.addEventListener('mouseleave',()=>{chartHover=-1;drawChart();});
 window.addEventListener('resize',()=>{if(state.view==='trade')drawChart();});
 $('depositAsset').onchange=updateDemoAddress;
 $('withdrawAsset').onchange=renderPortfolio;
 $('copyAddress').onclick=async()=>{try{await navigator.clipboard.writeText($('demoAddress').textContent);
  toast(t('copied'));}catch(e){toast($('demoAddress').textContent);}};
 $('depositForm').onsubmit=async e=>{e.preventDefault();
  const amount=parseFloat($('depositAmount').value);
  if(!amount||amount<=0)return toast(t('enterAmount'));
  await walletTx('deposit',$('depositAsset').value,amount,$('demoAddress').textContent);
  $('depositAmount').value='';toast(t('deposited'));};
 $('withdrawForm').onsubmit=async e=>{e.preventDefault();
  const asset=$('withdrawAsset').value,amount=parseFloat($('withdrawAmount').value);
  if(!amount||amount<=0)return toast(t('enterAmount'));
  if(amount>(state.wallet[asset]||0)+1e-12)return toast(t('insufficient'));
  await walletTx('withdraw',asset,amount,$('withdrawAddress').value.trim()||'DEMO-address');
  $('withdrawAmount').value='';toast(t('withdrawn'));};
 $('resetWallet').onclick=()=>{if(!confirm(t('confirmReset')))return;
  state.wallet=seedWallet();state.orders=[];state.txns=[];
  persistWallet();persistOrders();save('lbx_txns',[]);toast(t('resetDone'));renderAll();};
 $('historyFilter').onchange=renderHistory;
 $('exportCsv').onclick=()=>{const rows=[['time','symbol','side','type','price','amount','total','status','source'],
   ...state.orders.map(o=>[new Date(o.time).toISOString(),o.symbol,o.side,o.type,o.price,o.amount,o.total,o.status,o.source])];
  const blob=new Blob([rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='linn-binance-demo-history.csv';a.click();URL.revokeObjectURL(a.href);};
 $('alertForm').onsubmit=async e=>{e.preventDefault();
  const price=parseFloat($('alertPrice').value);
  if(!price||price<=0)return toast(t('enterPrice'));
  if(window.Notification&&Notification.permission==='default')Notification.requestPermission();
  const alert={id:'al-'+Date.now().toString(36),symbol:$('alertSymbol').value,
   condition:$('alertCondition').value,price,status:'ACTIVE',time:Date.now()};
  state.alerts.unshift(alert);
  save('lbx_alerts',state.alerts);renderAlerts();checkAlerts();toast(t('alertCreated'));
  try{const d=await api('alerts',{op:'create',symbol:alert.symbol,condition:alert.condition,
    targetPrice:price,demo:true});
   if(d.alert){alert.apiId=d.alert.id;save('lbx_alerts',state.alerts);renderAlerts();}}
  catch(err){/* localStorage fallback */}};
 $('refreshNews').onclick=loadNews;
 $('adminLoginForm').onsubmit=e=>{e.preventDefault();
  const pw=$('adminPassword').value;if(!pw)return;adminLogin(pw);};
 $('adminLogout').onclick=()=>{state.adminPw='';state.adminUnlocked=false;
  sessionStorage.removeItem('lbx_admin_pw');$('adminPassword').value='';fillAdminForm();};
 $('adminForm').onsubmit=e=>{e.preventDefault();saveSiteFromForm();};
 $('admReset').onclick=()=>{state.site=mergeSite(null);applySite();fillAdminForm();drawChart();};
 $('toggleApiLog').onclick=()=>{$('apiLogBody').classList.toggle('hidden');renderApiLog();};
 $('clearApiLog').onclick=()=>{save('lbx_api_log',[]);renderApiLog();};
}

// simulated tick when running on seed prices, so the demo feels live
function tick(){if(state.marketsLive)return;
 state.markets.forEach(m=>{const drift=(Math.random()-0.495)*0.0035;
  m.price*=1+drift;m.change24h+=drift*100;
  m.high24h=Math.max(m.high24h,m.price);m.low24h=Math.min(m.low24h,m.price);});
 const m=market();
 if(state.klines.length){const last=state.klines[state.klines.length-1];
  last.close=m.price;last.high=Math.max(last.high,m.price);last.low=Math.min(last.low,m.price);last.volume+=Math.random()*40;}
 if(state.view==='markets')renderMarkets();
 if(state.view==='trade'){renderTradeHead();drawChart();
  if(Math.random()>0.5){state.book=genBook(m);renderBook();}}
 if(state.view==='futures'){renderFuturesPositions();updateFuturesPreview();}
 if(state.view==='options')renderOptions();
 if(state.view==='margin')renderMargin();
 checkAlerts();checkLimitOrders();
 $('statBalance').textContent=fmtNum(walletValue(),2)+' USDT';}

async function init(){applyTheme();applySite();bind();syncSymbolOptions();
 $('symbolSelect').value=market(state.symbol).symbol;state.symbol=$('symbolSelect').value;
 applyLang();fillAdminForm();
 try{const d=await api('site');if(d&&d.site){state.site=mergeSite(d.site);applySite();fillAdminForm();}
  if(d&&d.fearGreed){state.fearGreed=d.fearGreed;renderFearGreed();}}
 catch(e){/* local site settings */}
 await loadMarkets(true);selectSymbol(state.symbol);loadNews();loadExtras();loadFearGreed();
 setInterval(tick,4000);
 setInterval(()=>{if(state.marketsLive)loadMarkets(true);},20000);
 setInterval(()=>{if(state.marketsLive&&state.view==='trade'){loadKlines();loadBook();}},30000);}
document.addEventListener('DOMContentLoaded',init);
