const API = "https://api.realmarketapi.com/api/v1";
const WS = "wss://api.realmarketapi.com";
const KEY = import.meta.env.VITE_REALMARKETAPI_KEY;

export type Candle = {
  SymbolCode: string;
  OpenPrice: number;
  HighPrice: number;
  LowPrice: number;
  ClosePrice: number;
  Volume: number;
  OpenTime: string;
};

// Latest value of an indicator, e.g. getIndicator("rsi", "XAUUSD", { period: "14" })
export async function getIndicator(name: string, symbol: string, params: Record<string, string> = {}) {
  const qs = new URLSearchParams({ apiKey: KEY, symbolCode: symbol, timeFrame: "H1", ...params });
  const res = await fetch(`${API}/indicator/${name}?${qs}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  return body.data[0];
}

// Streams the latest 100 one-minute candles (newest first). Returns a function that stops the stream.
export function streamCandles(symbol: string, onCandles: (candles: Candle[]) => void) {
  const ws = new WebSocket(`${WS}/candles?apiKey=${KEY}&symbolCode=${symbol}&timeFrame=M1`);
  ws.onmessage = (event) => onCandles(JSON.parse(event.data));
  return () => ws.close();
}
