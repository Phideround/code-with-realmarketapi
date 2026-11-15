# Live gold price widget (Episode 1)

A dependency-free widget that shows a live price card for any RealMarketAPI symbol.

```html
<div class="rma-ticker" data-symbol="XAUUSD" data-api-key="YOUR_API_KEY"></div>
<script src="ticker.js" defer></script>
```

Run the demo page with any static server, for example `npx serve .`, then open http://localhost:3000.

The key in `data-api-key` is visible to anyone who views the page. For production, point the widget at your own
backend instead with `data-api-base` (see [04-dotnet-backend](../04-dotnet-backend)).
