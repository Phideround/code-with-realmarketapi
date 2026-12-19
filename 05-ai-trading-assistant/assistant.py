"""AI gold trading assistant.

Claude reads live market data from RealMarketAPI through tools, follows the
trading-decision skill, and sends a Telegram alert when it finds a setup.
Informational only, not investment advice.
"""
import json
import os
import pathlib
import time

import anthropic
import httpx
from anthropic import beta_tool

# ---------- Config ----------
RMA_KEY = os.environ["REALMARKETAPI_KEY"]
RMA_URL = os.getenv("REALMARKETAPI_BASE_URL", "https://api.realmarketapi.com")
TELEGRAM_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN")
TELEGRAM_CHAT_ID = os.getenv("TELEGRAM_CHAT_ID")
SYMBOL, TIMEFRAME = "XAUUSD", "H1"
CHECK_EVERY_MINUTES = 60

client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY or your `ant auth login` profile
http = httpx.Client(base_url=RMA_URL, timeout=15)


def rma(route: str, **params) -> str:
    """Calls a RealMarketAPI REST route and returns the JSON body as text."""
    r = http.get(f"/api/v1/{route}", params={"apiKey": RMA_KEY, **params})
    if r.is_error:
        return f"Error {r.status_code}: {r.text}"
    return r.text


# ---------- Market data tools ----------
@beta_tool
def get_price(symbol_code: str, time_frame: str) -> str:
    """Latest price for a symbol: open, high, low, close, bid, ask and openTime.

    Args:
        symbol_code: Symbol, e.g. XAUUSD.
        time_frame: One of M1, M5, M15, H1, H4, D1.
    """
    return rma("price", symbolCode=symbol_code, timeFrame=time_frame)


@beta_tool
def get_candles(symbol_code: str, time_frame: str) -> str:
    """The last 10 OHLC candles for a symbol, newest first.

    Args:
        symbol_code: Symbol, e.g. XAUUSD.
        time_frame: One of M1, M5, M15, H1, H4, D1.
    """
    return rma("candle", symbolCode=symbol_code, timeFrame=time_frame)


@beta_tool
def get_rsi(symbol_code: str, time_frame: str, period: int = 14) -> str:
    """Relative Strength Index (momentum, 0 to 100).

    Args:
        symbol_code: Symbol, e.g. XAUUSD.
        time_frame: One of M1, M5, M15, H1, H4, D1.
        period: RSI period, usually 14.
    """
    return rma("indicator/rsi", symbolCode=symbol_code, timeFrame=time_frame, period=period)


@beta_tool
def get_support_resistance(symbol_code: str, time_frame: str) -> str:
    """Support and resistance levels with how many times price touched each.

    Args:
        symbol_code: Symbol, e.g. XAUUSD.
        time_frame: One of M1, M5, M15, H1, H4, D1.
    """
    return rma("indicator/support-resistance", symbolCode=symbol_code, timeFrame=time_frame)


@beta_tool
def get_atr(symbol_code: str, time_frame: str, period: int = 14) -> str:
    """Average True Range: the typical candle size, used to size stops.

    Args:
        symbol_code: Symbol, e.g. XAUUSD.
        time_frame: One of M1, M5, M15, H1, H4, D1.
        period: ATR period, usually 14.
    """
    return rma("indicator/atr", symbolCode=symbol_code, timeFrame=time_frame, period=period)


# ---------- Action tool ----------
@beta_tool
def send_trade_alert(direction: str, entry: float, stop_loss: float, take_profit: float,
                     confidence: str, reason: str) -> str:
    """Send the trader a trade alert. Call it only when there is a valid setup.

    Args:
        direction: "long" or "short".
        entry: Entry price.
        stop_loss: Invalidation price.
        take_profit: First target price.
        confidence: "low", "medium" or "high".
        reason: One or two sentences on why.
    """
    text = (f"🟡 {SYMBOL} {TIMEFRAME}: {direction.upper()} ({confidence} confidence)\n"
            f"Entry {entry} · Stop {stop_loss} · Target {take_profit}\n{reason}\n"
            "Not investment advice.")
    print("\n" + text + "\n")
    if TELEGRAM_TOKEN and TELEGRAM_CHAT_ID:
        httpx.post(f"https://api.telegram.org/bot{TELEGRAM_TOKEN}/sendMessage",
                   json={"chat_id": TELEGRAM_CHAT_ID, "text": text}, timeout=10)
    return "Alert sent."


# ---------- The agent ----------
SKILL_FILE = pathlib.Path(".agents/skills/realmarketapi-trading-decision/SKILL.md")
SKILL = SKILL_FILE.read_text(encoding="utf-8")
SYSTEM = SKILL + """

You are running unattended. Use only the tools you have; fetch fresh data every run.
If there is a valid setup, call send_trade_alert once. If not, stand aside and say why.
Finish with the decision in under ten lines."""

TOOLS = [get_price, get_candles, get_rsi, get_support_resistance, get_atr, send_trade_alert]


def analyse() -> None:
    runner = client.beta.messages.tool_runner(
        model="claude-opus-5-5",
        max_tokens=16000,
        thinking={"type": "adaptive"},
        output_config={"effort": "medium"},
        betas=["server-side-fallback-2026-07-01"],
        fallbacks="default",  # retry on a fallback model if this one declines
        system=SYSTEM,
        tools=TOOLS,
        messages=[{
            "role": "user",
            "content": f"Analyse {SYMBOL} on {TIMEFRAME} and tell me whether there is a trade.",
        }],
    )
    for message in runner:
        for block in message.content:
            if block.type == "tool_use":
                print(f"  → {block.name}({json.dumps(block.input)})")
            elif block.type == "text" and block.text.strip():
                print(block.text)
        if message.stop_reason == "refusal":
            print("The model declined this request.")


def main() -> None:
    print(f"AI trading assistant watching {SYMBOL} {TIMEFRAME}. Ctrl+C to stop.")
    while True:
        try:
            analyse()
        except anthropic.APIError as e:
            print(f"Claude API error: {e}")
        time.sleep(CHECK_EVERY_MINUTES * 60)


if __name__ == "__main__":
    main()
