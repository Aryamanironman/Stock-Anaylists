# Stock Analysis & AI Prediction Platform

A full-stack stock analysis application that combines real-time market data, technical indicators, and AI-powered price predictions.

## Features

- **Real-time Stock Data** — fetches live OHLCV data from Yahoo Finance across multiple timeframes (5m, 15m, 30m, 1h, 1d)
- **Technical Indicator Suite** — automatically calculated on the server:
  - RSI (Relative Strength Index) — 14-period
  - MACD (Moving Average Convergence Divergence) — 12/26/9
  - SMA (Simple Moving Averages) — 20, 50, 200 periods
  - Bollinger Bands — 20-period, 2 standard deviations
- **AI Price Prediction** — Gemini-powered analysis returning:
  - Trading signal (STRONG BUY / BUY / HOLD / SELL / STRONG SELL)
  - Confidence score (0–100%)
  - Concise explanation referencing indicator readings
  - Risk level and reason
  - Multi-timeframe targets (2, 4, 8 weeks)
- **Smart Caching** — 5-minute cache per symbol/timeframe to avoid rate limits
- **Paper Trading** — simulated portfolio sync (GitHub Gist integration placeholder)
- **Stock Search & Selector** — search any ticker symbol and switch between assets
- **Responsive Chart UI** — dark-themed chart container with indicators panel

## Tech Stack

**Backend**
- **Node.js / Express** — REST API server
- **Yahoo Finance v2** — reliable, free market data (no API key required)
- **technicalindicators** — open-source technical analysis calculations
- **Google Gemini API** — AI predictions (requires `GEMINI_API_KEY` in `.env`)
- **cors, dotenv, morgan** — middleware

**Frontend**
- **React (Vite)** — fast dev server and optimized builds
- **API proxy** — Vite dev server proxies `/api` to the Express backend

## Project Structure

```
.
├── server.js              # Express API (port 3000)
├── package.json
├── .env                   # GEMINI_API_KEY (optional)
└── client/
    ├── index.html
    ├── vite.config.js     # Proxies /api → localhost:3000
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        └── components/
            ├── Header.jsx
            ├── StockSelector.jsx
            ├── ChartContainer.jsx
            ├── IndicatorsPanel.jsx
            ├── AIInsightsCard.jsx
            ├── PaperTrading.jsx
            └── Footer.jsx
```

## Getting Started

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Configure environment (optional for AI predictions)

```bash
# In project root
echo "GEMINI_API_KEY=your_key_here" > .env
```

Without a Gemini key, the AI endpoint returns a mock response so you can still test the UI.

### 3. Run dev servers

```bash
npm run dev
```

This starts both the Express API (port 3000) and the Vite React app (port 5173) concurrently.

### 4. Build for production

```bash
npm run build
# Then serve the Express server — it will serve client/dist automatically
npm start
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/api/stock/:symbol?timeframe=1d` | OHLCV data + technical indicators |
| `POST` | `/api/ai/predict` | AI price signal and targets |
| `POST` | `/api/portfolio/sync` | Paper trading sync (mock) |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | No | Google Gemini API key for AI predictions |
| `PORT` | No | Server port (default: 3000) |