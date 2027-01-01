const CURRENCIES = [
  ["ZMW","Zambian Kwacha","🇿🇲"],["ZAR","South African Rand","🇿🇦"],["NGN","Nigerian Naira","🇳🇬"],
  ["KES","Kenyan Shilling","🇰🇪"],["GHS","Ghanaian Cedi","🇬🇭"],["BWP","Botswana Pula","🇧🇼"],
  ["ZWG","Zimbabwe Gold","🇿🇼"],["MWK","Malawian Kwacha","🇲🇼"],["TZS","Tanzanian Shilling","🇹🇿"],
  ["UGX","Ugandan Shilling","🇺🇬"],["EGP","Egyptian Pound","🇪🇬"],["MAD","Moroccan Dirham","🇲🇦"],
  ["NAD","Namibian Dollar","🇳🇦"],["MUR","Mauritian Rupee","🇲🇺"],["ETB","Ethiopian Birr","🇪🇹"],
  ["RWF","Rwandan Franc","🇷🇼"],["XOF","West African CFA Franc","🌍"],["XAF","Central African CFA Franc","🌍"],
  ["USD","US Dollar","🇺🇸"],["EUR","Euro","🇪🇺"],["GBP","British Pound","🇬🇧"],["JPY","Japanese Yen","🇯🇵"]
];
const EXCHANGES = [
  ["🇿🇲","LuSE","Lusaka Securities Exchange","Zambia"],["🇿🇦","JSE","Johannesburg Stock Exchange","South Africa"],
  ["🇳🇬","NGX","Nigerian Exchange","Nigeria"],["🇰🇪","NSE","Nairobi Securities Exchange","Kenya"],
  ["🇬🇭","GSE","Ghana Stock Exchange","Ghana"],["🇧🇼","BSE","Botswana Stock Exchange","Botswana"],
  ["🇿🇼","ZSE","Zimbabwe Stock Exchange","Zimbabwe"]
];
const $ = id => document.getElementById(id);
let rates = null, rateUpdated = null, rateBase = "USD", activeView = "overview";
const fmt = (n, currency, digits=2) => {
  try { return new Intl.NumberFormat("en-US",{style:"currency",currency,maximumFractionDigits:digits}).format(n); }
  catch { return `${n.toFixed(digits)} ${currency}`; }
};
const number = v => Number.parseFloat(v) || 0;
function fillSelect(id, selected="ZMW") {
  const el=$(id); if(!el)return;
  el.innerHTML=CURRENCIES.map(([c,n,f])=>`<option value="${c}" ${c===selected?"selected":""}>${f} ${c} — ${n}</option>`).join("");
}
function fillShortSelect(id, selected="ZMW") {
  const el=$(id); if(!el)return;
  el.innerHTML=CURRENCIES.map(([c,n,f])=>`<option value="${c}" ${c===selected?"selected":""}>${f} ${c}</option>`).join("");
}
function fillAllSelects(){
  fillSelect("quick-from","USD");fillSelect("quick-to","ZMW");fillSelect("from-currency","USD");fillSelect("to-currency","ZMW");
  fillShortSelect("stock-currency","ZAR");fillShortSelect("investment-currency","USD");fillShortSelect("calc-price-currency","ZAR");
}
async function loadRates(base="USD"){
  $("sidebar-feed-status").textContent="Connecting to public FX source…";
  $("feed-state").textContent="Loading";
  try{
    const res=await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`,{cache:"no-store"});
    if(!res.ok)throw new Error(`HTTP ${res.status}`);
    const data=await res.json();
    if(data.result!=="success"||!data.rates)throw new Error("Rate source returned no rates");
    rates=data.rates;rateBase=base;rateUpdated=data.time_last_update_utc||null;
    const date=rateUpdated?new Date(data.time_last_update_utc):null;
    $("sidebar-feed-status").textContent=date?`Updated ${date.toLocaleString()}`:"Connected";
    $("feed-state").textContent="Connected";
    $("feed-detail").textContent="Public reference rates";
    $("currency-feed-pill").textContent="Reference rates connected";
    $("last-refresh").textContent=date?`Provider update: ${date.toLocaleString()}`:"Provider connected";
    $("rate-date").textContent=date?`Provider update: ${date.toLocaleString()}`:"Update timestamp unavailable";
    $("sidebar-feed-status").style.color="#9ee6d8";
    updateCurrencyOutputs();updateQuick();
  }catch(err){
    $("sidebar-feed-status").textContent="Feed unavailable";
    $("feed-state").textContent="Offline";
    $("feed-detail").textContent="Try refreshing the feed";
    $("currency-feed-pill").textContent="Feed unavailable";
    $("rate-summary").textContent="Could not retrieve rates. Check your internet connection and try again.";
    toast("Could not load exchange rates.");
  }
}
function rate(from,to){
  if(!rates)return null;
  if(from===to)return 1;
  if(rateBase===from&&rates[to])return rates[to];
  if(rateBase===to&&rates[from])return 1/rates[from];
  if(rates[from]&&rates[to])return rates[to]/rates[from];
  return null;
}
function updateCurrencyOutputs(){
  const from=$("from-currency").value,to=$("to-currency").value,amt=number($("from-amount").value),r=rate(from,to);
  $("to-amount").textContent=r===null?"Unavailable":fmt(amt*r,to,2);
  $("rate-summary").textContent=r===null?"Rate unavailable":`1 ${from} = ${r.toLocaleString("en-US",{maximumFractionDigits:6})} ${to}`;
}
function updateQuick(){
  if(!rates)return;
  const from=$("quick-from").value,to=$("quick-to").value,amt=number($("quick-amount").value),r=rate(from,to);
  $("quick-result").textContent=r===null?"Unavailable":fmt(amt*r,to,2);
  $("quick-rate").textContent=r===null?"Rate unavailable":`1 ${from} = ${r.toFixed(5)} ${to}`;
}
function renderMarkets(){
  $("market-list").innerHTML=EXCHANGES.slice(0,5).map(([flag,code,name,country])=>`<div class="market-row"><div class="market-left"><span class="market-flag">${flag}</span><div><b>${name}</b><small>${code} • ${country}</small></div></div><span class="market-status">Feed not connected</span></div>`).join("");
  $("exchange-cards").innerHTML=EXCHANGES.map(([flag,code,name,country])=>`<div class="exchange-card"><span class="exchange-flag">${flag}</span><b>${code}</b><small>${name}</small><small>${country}</small><span>Live feed not connected</span></div>`).join("");
  $("stock-exchange").innerHTML=EXCHANGES.map((x,i)=>`<option value="${i}">${x[1]} — ${x[2]}</option>`).join("");
}
function showView(view){
  activeView=view;
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===`view-${view}`));
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  const titles={overview:"Overview",currency:"Currency converter",stocks:"Stocks & ETFs",calculator:"Investment calculator",history:"Saved history"};
  $("page-title").textContent=titles[view]||"Overview";
  $("sidebar").classList.remove("open");
  if(view==="history")renderHistory();
  window.scrollTo({top:0,behavior:"smooth"});
}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function saveHistory(item){
  const h=JSON.parse(localStorage.getItem("africonvert-history")||"[]");h.unshift({...item,at:new Date().toISOString()});
  localStorage.setItem("africonvert-history",JSON.stringify(h.slice(0,50)));toast("Saved on this device.");
}
function renderHistory(){
  const h=JSON.parse(localStorage.getItem("africonvert-history")||"[]");
  $("history-list").innerHTML=h.length?h.map(x=>`<div class="history-item"><div><b>${x.title}</b><small>${new Date(x.at).toLocaleString()} • ${x.detail}</small></div><strong>${x.value}</strong></div>`).join(""):`<div class="empty-state">No saved activity yet. Save a currency conversion to see it here.</div>`;
}
function calculate(){
  const amount=number($("investment-amount").value),from=$("investment-currency").value,price=number($("calc-share-price").value),to=$("calc-price-currency").value;
  const feePct=number($("fee-percent").value),yieldPct=number($("dividend-yield").value),taxPct=Math.min(100,number($("withholding-tax").value));
  const fx=rate(from,to);
  if(!amount||!price||fx===null){toast("Enter a valid amount and share price; confirm FX rate availability.");return}
  const budget=amount*fx,feeRate=feePct/100,qty=Math.floor(budget/(price*(1+feeRate)));
  const cost=qty*price,fees=cost*feeRate,remaining=budget-cost-fees;
  const gross=cost*yieldPct/100,net=gross*(1-taxPct/100);
  $("share-count").textContent=qty.toLocaleString();
  $("share-count-note").textContent=`Estimated whole shares at ${fmt(price,to)} each`;
  $("result-investment").textContent=fmt(budget,to);
  $("result-fees").textContent=fmt(fees,to);
  $("result-cost").textContent=fmt(cost,to);
  $("result-remaining").textContent=fmt(remaining,to);
  $("result-gross-dividend").textContent=fmt(gross,to);
  $("result-net-dividend").textContent=fmt(net,to);
  $("calc-warning").textContent=`Converted at 1 ${from} = ${fx.toFixed(6)} ${to}. Assumes fee ${feePct}% of share value and an annual dividend yield of ${yieldPct}%. Dividend tax assumption: ${taxPct}%. This is not a quote or return forecast.`;
}
function init(){
  fillAllSelects();renderMarkets();
  $("today-label").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
  $("year").textContent=new Date().getFullYear();
  $("currency-tags").innerHTML=CURRENCIES.map(([c,n])=>`<span class="currency-tag">${c}</span>`).join("");
  document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
  ["from-amount","from-currency","to-currency"].forEach(id=>$(id).addEventListener("input",updateCurrencyOutputs));
  ["quick-amount","quick-from","quick-to"].forEach(id=>$(id).addEventListener("input",updateQuick));
  $("swap-currencies").addEventListener("click",()=>{const a=$("from-currency").value;$("from-currency").value=$("to-currency").value;$("to-currency").value=a;updateCurrencyOutputs()});
  $("quick-swap").addEventListener("click",()=>{const a=$("quick-from").value;$("quick-from").value=$("quick-to").value;$("quick-to").value=a;updateQuick()});
  $("refresh-rates").addEventListener("click",()=>loadRates("USD"));
  $("save-conversion").addEventListener("click",()=>{const from=$("from-currency").value,to=$("to-currency").value,r=rate(from,to),amount=number($("from-amount").value);if(r===null){toast("No rate available to save.");return}saveHistory({title:`${fmt(amount,from)} → ${fmt(amount*r,to)}`,detail:`${from} to ${to}`,value:fmt(amount*r,to)})});
  $("calculate-investment").addEventListener("click",calculate);
  $("use-stock-quote").addEventListener("click",()=>{
    const price=number($("stock-price").value),currency=$("stock-currency").value;
    if(!price){toast("Enter a valid share price first.");return}
    $("calc-share-price").value=price;$("calc-price-currency").value=currency;
    const investmentCurrency=$("investment-currency").value;
    $("stock-name").value=$("stock-name").value||$("stock-symbol").value;
    showView("calculator");calculate();
    toast("Manual quote transferred to calculator.");
  });
  $("clear-history").addEventListener("click",()=>{if(confirm("Clear saved AfriConvert history on this device?")){localStorage.removeItem("africonvert-history");renderHistory();toast("History cleared.")}});
  $("mobile-menu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
  loadRates("USD");
}
document.addEventListener("DOMContentLoaded",init);
