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
 estReceive:'You receive (after fee) ≈'},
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
 estReceive:'ရရှိမည် (fee နောက်ပိုင်း) ≈'}};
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
 heroSubtitle:'Live-ish market prices, candlestick charts, order book and a paper-trading wallet — practice with 10,000 demo USDT.',
 announcement:'⚠️ DEMO fictional exchange — no real money, no real crypto, not affiliated with Binance.',
 colors:{accent:'#f0b90b',header:'#181a20',button:'#f0b90b',background:'#0b0e11',bg:'#0b0e11'},
 sections:{hero:true,markets:true,trade:true,portfolio:true,history:true,watchlist:true,alerts:true,news:true},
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
 adminUnlocked:!!sessionStorage.getItem('lbx_admin_pw'), view:'markets'};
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
 if(v==='portfolio')renderPortfolio();window.scrollTo({top:0,behavior:'smooth'});}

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
 $('marketsNote').textContent=(state.marketsLive?'● '+(state.marketsSource||t('apiLive')):'○ '+t('seedPrices'))+' · DEMO';
 $('statPairs').textContent=state.markets.length;
 $('statVolume').textContent='$'+fmtNum(state.markets.reduce((a,m)=>a+m.volume24h,0)/1e9,2)+'B';
 $('statSource').textContent=state.marketsLive?(/seed/i.test(state.marketsSource||'')?t('seedPrices'):'CoinGecko API'):t('seedPrices');
 document.querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>toggleWatch(b.dataset.star));
 document.querySelectorAll('[data-trade]').forEach(b=>b.onclick=()=>{selectSymbol(b.dataset.trade);showView('trade');});}
function syncSymbolOptions(){const opts=state.markets.map(m=>'<option value="'+esc(m.symbol)+'">'+esc(m.base)+'/'+esc(m.quote)+'</option>').join('');
 for(const id of['symbolSelect','alertSymbol']){const el=$(id);const cur=el.value||state.symbol;el.innerHTML=opts;el.value=market(cur).symbol;}
 const assets=['USDT',...state.markets.map(m=>m.base)];
 const aopts=[...new Set(assets)].map(a=>'<option value="'+esc(a)+'">'+esc(a)+'</option>').join('');
 for(const id of['depositAsset','withdrawAsset']){const el=$(id);const cur=el.value||'USDT';el.innerHTML=aopts;el.value=cur;}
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
 $('chartSource').textContent=state.klinesLive?'● '+(state.klinesSource||t('apiLive')):'○ '+t('seedPrices');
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
async function loadBook(){const m=market();
 try{const d=await api('orderbook&symbol='+encodeURIComponent(state.symbol));
  const b=d.orderbook||d.book||d;const asks=normLevels(b.asks),bids=normLevels(b.bids);
  if(!asks.length||!bids.length)throw new Error('empty book');
  state.book={asks:asks.slice(0,14).sort((a,b2)=>b2[0]-a[0]),bids:bids.slice(0,14).sort((a,b2)=>b2[0]-a[0])};
 }catch(e){state.book=genBook(m);}
 state.recent=Array.from({length:12},(_,i)=>{const up=Math.random()>0.48;
  return{price:m.price*(1+(Math.random()-0.5)*0.0016),amount:(Math.random()*1.8+0.01)*(100/Math.max(m.price,1))*10,
   time:Date.now()-i*47000,side:up?'buy':'sell'};});
 renderBook();}
function renderBook(){if(!state.book)state.book=genBook(market());const m=market();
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
 renderHistory();renderWatchlist();renderAlerts();renderNews();renderApiLog();}

// ---------- admin ----------
const SECTION_KEYS=['hero','markets','trade','portfolio','history','watchlist','alerts','news'];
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
  history:true,watchlist:true,alerts:true,news:true,...state.site.sections};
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
function bind(){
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
 checkAlerts();checkLimitOrders();
 $('statBalance').textContent=fmtNum(walletValue(),2)+' USDT';}

async function init(){applyTheme();applySite();bind();syncSymbolOptions();
 $('symbolSelect').value=market(state.symbol).symbol;state.symbol=$('symbolSelect').value;
 applyLang();fillAdminForm();
 try{const d=await api('site');if(d&&d.site){state.site=mergeSite(d.site);applySite();fillAdminForm();}}
 catch(e){/* local site settings */}
 await loadMarkets(true);selectSymbol(state.symbol);loadNews();
 setInterval(tick,4000);
 setInterval(()=>{if(state.marketsLive)loadMarkets(true);},20000);
 setInterval(()=>{if(state.marketsLive&&state.view==='trade'){loadKlines();loadBook();}},30000);}
document.addEventListener('DOMContentLoaded',init);
