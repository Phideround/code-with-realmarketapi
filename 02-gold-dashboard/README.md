# Real-time trading dashboard (Episode 2)

React + TypeScript + Vite. Streams the latest 100 one-minute candles over the RealMarketAPI WebSocket into a
[lightweight-charts](https://github.com/tradingview/lightweight-charts) candlestick chart, and shows RSI(14) and
MACD(12, 26, 9) from the REST API.

```bash
cp .env.example .env.local   # then put your key in VITE_REALMARKETAPI_KEY
npm install
npm run dev
```

WebSocket streaming needs the Plus plan or above; indicator endpoints need Pro or above.
The key is bundled into the browser app, so for a public site proxy the API through a backend.
