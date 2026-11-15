// RealMarketAPI live price widget.
// Usage: <div class="rma-ticker" data-symbol="XAUUSD" data-api-key="YOUR_API_KEY"></div>
(() => {
  const API_BASE = "https://api.realmarketapi.com";
  const REFRESH_MS = 5000;

  const css = `
    .rma-card { font: 14px/1.4 system-ui, sans-serif; width: 280px; padding: 18px 20px;
      border-radius: 16px; background: #0f1020; color: #fff; box-shadow: 0 12px 32px rgba(15,16,32,.25); }
    .rma-head { display: flex; justify-content: space-between; color: #a5a8ff; font-weight: 600; }
    .rma-price { font-size: 34px; font-weight: 700; margin: 6px 0 2px; transition: color .4s; }
    .rma-price.up { color: #4ade80; } .rma-price.down { color: #f87171; }
    .rma-change.up { color: #4ade80; } .rma-change.down { color: #f87171; }
    .rma-row { display: flex; justify-content: space-between; color: #9ca3af; font-size: 12px; margin-top: 10px; }
    .rma-foot { margin-top: 12px; font-size: 11px; color: #6b7280; }`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

  const fmt = (n) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  async function fetchPrice(el) {
    const { symbol, apiKey, apiBase = API_BASE } = el.dataset;
    const params = new URLSearchParams({ symbolCode: symbol, timeFrame: "D1" });
    if (apiKey) params.set("apiKey", apiKey); // not needed when apiBase is your own backend
    const res = await fetch(`${apiBase}/api/v1/price?${params}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function render(el, p, last) {
    const change = p.closePrice - p.openPrice;
    const pct = (change / p.openPrice) * 100;
    const dir = change >= 0 ? "up" : "down";
    const tick = last == null || p.closePrice === last ? "" : p.closePrice > last ? "up" : "down";
    el.innerHTML = `
      <div class="rma-card">
        <div class="rma-head"><span>${p.symbolCode}</span><span>LIVE</span></div>
        <div class="rma-price ${tick}">${fmt(p.closePrice)}</div>
        <div class="rma-change ${dir}">${change >= 0 ? "+" : ""}${fmt(change)} (${pct.toFixed(2)}%) today</div>
        <div class="rma-row"><span>Bid ${fmt(p.bid)}</span><span>Ask ${fmt(p.ask)}</span></div>
        <div class="rma-foot">Updated ${new Date().toLocaleTimeString()} · Powered by RealMarketAPI</div>
      </div>`;
  }

  async function start(el) {
    let last = null;
    const update = async () => {
      try {
        const p = await fetchPrice(el);
        render(el, p, last);
        last = p.closePrice;
      } catch (err) {
        console.error("RealMarketAPI widget:", err);
      }
    };
    await update();
    setInterval(update, REFRESH_MS);
  }

  document.querySelectorAll(".rma-ticker").forEach(start);
})();
