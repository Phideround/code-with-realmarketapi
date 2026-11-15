"""Gold price alert bot: watches prices with RealMarketAPI and alerts when a level is crossed."""
import os
import time
from dataclasses import dataclass
from datetime import datetime

import httpx
from realmarketapi_sdk import RealMarketApiClient

API_KEY = os.environ["REALMARKETAPI_KEY"]
BASE_URL = os.getenv("REALMARKETAPI_BASE_URL", "https://api.realmarketapi.com")
TELEGRAM_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID")
POLL_SECONDS = 5


@dataclass
class Alert:
    symbol: str
    direction: str  # "above" or "below"
    level: float
    fired: bool = False


ALERTS = [
    Alert("XAUUSD", "above", 4020.00),
    Alert("XAUUSD", "below", 4005.00),
]


def crossed(alert: Alert, previous: float, price: float) -> bool:
    if alert.direction == "above":
        return previous < alert.level <= price
    return previous > alert.level >= price


def notify(message: str) -> None:
    print(f"\033[93m🔔 {message}\033[0m", flush=True)
    if TELEGRAM_TOKEN and TELEGRAM_CHAT_ID:
        httpx.post(
            f"https://api.telegram.org/bot{TELEGRAM_TOKEN}/sendMessage",
            json={"chat_id": TELEGRAM_CHAT_ID, "text": message},
        )


def main() -> None:
    client = RealMarketApiClient(api_key=API_KEY, base_url=BASE_URL)
    symbols = sorted({a.symbol for a in ALERTS})
    last: dict[str, float] = {}
    print(f"Watching {', '.join(symbols)} · {len(ALERTS)} alerts · every {POLL_SECONDS}s", flush=True)

    while True:
        for symbol in symbols:
            price = client.get_price(symbol, "M1")["closePrice"]
            now = datetime.now().strftime("%H:%M:%S")
            print(f"{now}  {symbol}  {price:,.2f}", flush=True)

            previous = last.get(symbol)
            last[symbol] = price
            if previous is None:
                continue
            for alert in ALERTS:
                if alert.symbol == symbol and not alert.fired and crossed(alert, previous, price):
                    alert.fired = True
                    notify(f"{symbol} crossed {alert.direction} {alert.level:,.2f} (now {price:,.2f})")

        time.sleep(POLL_SECONDS)


if __name__ == "__main__":
    main()
