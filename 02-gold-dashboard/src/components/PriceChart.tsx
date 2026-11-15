import { useEffect, useRef } from "react";
import { createChart, type IChartApi, type ISeriesApi, type UTCTimestamp } from "lightweight-charts";
import type { Candle } from "../lib/realmarketapi";

export function PriceChart({ candles }: { candles: Candle[] }) {
  const container = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi>();
  const series = useRef<ISeriesApi<"Candlestick">>();

  useEffect(() => {
    chart.current = createChart(container.current!, {
      autoSize: true,
      layout: { background: { color: "transparent" }, textColor: "#9ca3c8" },
      grid: { vertLines: { color: "#1f2140" }, horzLines: { color: "#1f2140" } },
      timeScale: { timeVisible: true, borderColor: "#2a2c4a" },
      rightPriceScale: { borderColor: "#2a2c4a" },
    });
    series.current = chart.current.addCandlestickSeries({
      upColor: "#4ade80", downColor: "#f87171", borderVisible: false,
      wickUpColor: "#4ade80", wickDownColor: "#f87171",
    });
    return () => chart.current?.remove();
  }, []);

  useEffect(() => {
    const precision = candles[0]?.ClosePrice < 10 ? 5 : 2;
    series.current?.applyOptions({ priceFormat: { type: "price", precision, minMove: 1 / 10 ** precision } });
    series.current?.setData(
      [...candles].reverse().map((c) => ({
        time: (Date.parse(c.OpenTime) / 1000) as UTCTimestamp,
        open: c.OpenPrice, high: c.HighPrice, low: c.LowPrice, close: c.ClosePrice,
      })),
    );
    if (candles.length) chart.current?.timeScale().fitContent();
  }, [candles]);

  return <div className="chart" ref={container} />;
}
