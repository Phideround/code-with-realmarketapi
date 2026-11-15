# Gold price alert bot (Episode 3)

Polls RealMarketAPI every 5 seconds with the official Python SDK and alerts once when a price crosses one of your
levels (edit `ALERTS` in `alert_bot.py`). Alerts print to the terminal and, optionally, go to Telegram.

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export REALMARKETAPI_KEY=your_key
# optional: export TELEGRAM_BOT_TOKEN=... TELEGRAM_CHAT_ID=...
python alert_bot.py
```
