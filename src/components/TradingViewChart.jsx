import React, { useEffect, useRef } from 'react';

const TradingViewChart = ({ symbol = 'BINANCE:BTCUSDT' }) => {
  const containerRef = useRef();

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;

    script.onload = () => {
      if (window.TradingView) {
        new window.TradingView.widget({
          container_id: "tradingview_chart",
          autosize: true,
          symbol: symbol,
          interval: "1", // 1-minute candles
          timezone: "Etc/UTC",
          theme: "dark", // or "dark"
          style: "1", // 1 = candlestick
          locale: "en",
          enable_publishing: false,
          allow_symbol_change: true,
          hide_side_toolbar: false,
          withdateranges: true,
          details: true,
          studies: [],
        });
      }
    };

    containerRef.current.appendChild(script);
  }, [symbol]);

  return (
    <div
      id="tradingview_chart"
      ref={containerRef}
      style={{ height: "460px", width: "100%" }}
    />
  );
};

export default TradingViewChart;
