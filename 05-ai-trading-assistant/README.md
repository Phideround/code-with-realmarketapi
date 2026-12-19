# AI Trading Assistant

Every hour, Claude reads live gold (XAUUSD) data from RealMarketAPI, follows the
`realmarketapi-trading-decision` agent skill, and sends you a Telegram alert when
it finds a trade setup. About 160 lines of Python.

```
  RealMarketAPI ──REST──▶  tools (Python functions)  ◀──── tool runner ────▶  Claude Opus 5.5
                           get_price  get_candles                               │  instructions:
                           get_rsi    get_support_resistance                    │  SKILL.md
                           get_atr                                              ▼
                                                     send_trade_alert ──▶  terminal + Telegram
```

## Setup

```bash
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
npx skills add Phideround/realmarketapi-agent-skills -s realmarketapi-trading-decision -a universal -y

export REALMARKETAPI_KEY=your_key      # https://realmarketapi.com/register (indicators need Pro)
ant auth login                         # or: export ANTHROPIC_API_KEY=...
python assistant.py
```

Optional Telegram alerts: create a bot with @BotFather, send it a message, then set
`TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` (see `.env.example`).

## Before you run it for real

- **Cost:** each run is a handful of Claude calls. Checking hourly keeps the bill small.
- **Data:** the indicator tools (RSI, support/resistance, ATR) need the Pro plan or higher.
- **Hosting:** any small server with a process manager, or turn the loop into a scheduled job.
- **Not investment advice.** An AI can be confidently wrong: use it to find setups, then check them.

## Ideas

- Watch several symbols (XAUUSD, EURUSD, BTCUSD).
- Add an H4 trend check before taking an H1 trade.
- Install more skills: `realmarketapi-position-sizing`, `realmarketapi-trade-journal`.
- On Pro, connect the RealMarketAPI MCP server (33 tools) instead of writing tools yourself.

Built in [Code with RealMarketAPI #5](https://www.youtube.com/@realtimemarketapi).
