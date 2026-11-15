import { useEffect, useState } from "react";
import { getIndicator, streamCandles, type Candle } from "./lib/realmarketapi";
import { PriceChart } from "./components/PriceChart";

const SYMBOLS = ["XAUUSD", "EURUSD", "BTCUSD"];
type Macd = { macd: number; signal: number; histogram: number };

export default function App() {
  const [symbol, setSymbol] = useState("XAUUSD");
  const [candles, setCandles] = useState<Candle[]>([]);
  const [rsi, setRsi] = useState<number>();
  const [macd, setMacd] = useState<Macd>();

  // Live candles over WebSocket
  useEffect(() => {
    setCandles([]);
    return streamCandles(symbol, setCandles);
  }, [symbol]);

  // Indicators over REST, refreshed every minute
  useEffect(() => {
    const load = async () => {
      setRsi((await getIndicator("rsi", symbol, { period: "14" })).value);
      setMacd(await getIndicator("macd", symbol));
    };
    load();
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, [symbol]);

  const last = candles[0];
  const first = candles[candles.length - 1];
  const change = last && first ? last.ClosePrice - first.OpenPrice : 0;
  const digits = last && last.ClosePrice < 10 ? 5 : 2; // forex pairs need more decimals
  const rsiLabel = rsi == null ? "" : rsi > 70 ? "Overbought" : rsi < 30 ? "Oversold" : "Neutral";

  return (
    <main>
      <header>
        <h1>Market Dashboard</h1>
        <nav>
          {SYMBOLS.map((s) => (
            <button key={s} className={s === symbol ? "active" : ""} onClick={() => setSymbol(s)}>{s}</button>
          ))}
        </nav>
      </header>

      <section className="price">
        <span className="symbol">{symbol}</span>
        <strong>{last ? last.ClosePrice.toFixed(digits) : "…"}</strong>
        <span className={change >= 0 ? "up" : "down"}>
          {change >= 0 ? "+" : ""}{change.toFixed(digits)} (100 min)
        </span>
      </section>

      <PriceChart candles={candles} />

      <section className="cards">
        <div className="card">
          <h2>RSI (14)</h2>
          <strong>{rsi?.toFixed(1) ?? "…"}</strong>
          <span>{rsiLabel}</span>
        </div>
        <div className="card">
          <h2>MACD (12, 26, 9)</h2>
          <strong className={macd && macd.histogram >= 0 ? "up" : "down"}>{macd?.histogram.toFixed(digits + 1) ?? "…"}</strong>
          <span>MACD {macd?.macd.toFixed(digits + 1)} · Signal {macd?.signal.toFixed(digits + 1)}</span>
        </div>
      </section>
    </main>
  );
}
