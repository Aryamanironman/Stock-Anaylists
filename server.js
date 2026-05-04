import express from 'express';
import cors from 'cors';
import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance();
import dotenv from 'dotenv';
import { RSI, MACD, SMA, BollingerBands } from 'technicalindicators';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Gemini setup
const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// Cache memory
const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 mins

// Helpers
const getYahooTimeframe = (tf) => {
  const map = {
    '5m': { interval: '5m', range: '5d' },
    '10m': { interval: '15m', range: '5d' }, // 10m not always supported, use 15m
    '15m': { interval: '15m', range: '5d' },
    '30m': { interval: '30m', range: '1mo' },
    '1h': { interval: '60m', range: '1mo' },
    '1d': { interval: '1d', range: '6mo' },
  };
  return map[tf] || map['1d'];
};

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/stock/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const { timeframe = '1d' } = req.query;
    
    const cacheKey = `${symbol}-${timeframe}`;
    if (cache.has(cacheKey) && (Date.now() - cache.get(cacheKey).timestamp < CACHE_DURATION)) {
      return res.json(cache.get(cacheKey).data);
    }

    // Alpha Vantage logic would go here if API key is provided, but using Yahoo Finance for reliability
    const { interval, range } = getYahooTimeframe(timeframe);
    const dateQuery = new Date();
    if (range === '5d') dateQuery.setDate(dateQuery.getDate() - 5);
    else if (range === '1mo') dateQuery.setMonth(dateQuery.getMonth() - 1);
    else dateQuery.setMonth(dateQuery.getMonth() - 6);

    const queryOptions = { period1: dateQuery, interval };
    const result = await yahooFinance.chart(symbol, queryOptions);
    
    if (!result || !result.quotes || result.quotes.length === 0) {
      throw new Error('No data found');
    }

    const quotes = result.quotes.filter(q => q.close !== null);
    
    // Calculate Indicators
    const closes = quotes.map(q => q.close);
    
    const rsiValues = RSI.calculate({ values: closes, period: 14 });
    const macdValues = MACD.calculate({ 
      values: closes, 
      fastPeriod: 12, 
      slowPeriod: 26, 
      signalPeriod: 9, 
      SimpleMAOscillator: false, 
      SimpleMASignal: false 
    });
    
    const sma20 = SMA.calculate({ values: closes, period: 20 });
    const sma50 = SMA.calculate({ values: closes, period: 50 });
    const sma200 = SMA.calculate({ values: closes, period: 200 });
    
    const bbValues = BollingerBands.calculate({ values: closes, period: 20, stdDev: 2 });
    
    const lastQuote = quotes[quotes.length - 1];
    const prevQuote = quotes[quotes.length - 2] || lastQuote;
    const currentPrice = lastQuote.close;
    const changePct = ((currentPrice - prevQuote.close) / prevQuote.close) * 100;

    const data = {
      history: quotes.map(q => ({
        time: q.date.getTime(),
        open: q.open,
        high: q.high,
        low: q.low,
        close: q.close,
        volume: q.volume
      })),
      currentPrice,
      changePct,
      high: Math.max(...quotes.slice(-20).map(q => q.high)),
      low: Math.min(...quotes.slice(-20).map(q => q.low)),
      volume: lastQuote.volume,
      indicators: {
        rsi: rsiValues[rsiValues.length - 1] || 50,
        macd: macdValues[macdValues.length - 1] || { MACD: 0, signal: 0, histogram: 0 },
        sma20: sma20[sma20.length - 1] || currentPrice,
        sma50: sma50[sma50.length - 1] || currentPrice,
        sma200: sma200[sma200.length - 1] || currentPrice,
        bb: bbValues[bbValues.length - 1] || { lower: currentPrice, middle: currentPrice, upper: currentPrice }
      }
    };

    cache.set(cacheKey, { timestamp: Date.now(), data });
    res.json(data);
  } catch (error) {
    console.error('Error fetching stock data:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ai/predict', async (req, res) => {
  try {
    const { symbol, timeframe, currentPrice, indicators } = req.body;
    
    if (!genAI) {
      // Mock fallback if no API key
      return res.json({
        signal: 'STRONG BUY',
        confidence: 85,
        explanation: `Based on technical indicators, ${symbol} is showing strong bullish momentum... [Add GEMINI_API_KEY to .env for real AI analysis]`,
        riskLevel: 'MEDIUM',
        riskReason: 'Market volatility in tech sector',
        multiTimeframe: [
          { period: '2 Weeks', signal: 'Buy', target: (currentPrice * 1.05).toFixed(2) },
          { period: '4 Weeks', signal: 'Strong Buy', target: (currentPrice * 1.1).toFixed(2) },
          { period: '8 Weeks', signal: 'Hold', target: (currentPrice * 1.15).toFixed(2) }
        ]
      });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    
    const prompt = `
      Act as an expert quantitative analyst and stock market predictor.
      Analyze ${symbol} on a ${timeframe} timeframe.
      Current Price: $${currentPrice}
      Technical Indicators:
      - RSI: ${indicators.rsi.toFixed(2)}
      - MACD Histogram: ${indicators.macd.histogram?.toFixed(3)}
      - SMA 20: $${indicators.sma20.toFixed(2)}
      - Bollinger Bands Upper/Lower: $${indicators.bb.upper?.toFixed(2)} / $${indicators.bb.lower?.toFixed(2)}
      
      Respond with ONLY a valid JSON object matching this structure block exactly (no markdown formatting):
      {
        "signal": "STRONG BUY" | "BUY" | "HOLD" | "SELL" | "STRONG SELL",
        "confidence": number between 0-100,
        "explanation": "A concise 2-sentence explanation of finding golden cross, bullish/bearish trends, or reversals.",
        "riskLevel": "LOW" | "MEDIUM" | "HIGH",
        "riskReason": "1 short sentence explaining the risk level",
        "multiTimeframe": [
          { "period": "2 Weeks", "signal": "Buy", "target": "price_number_as_string" },
          { "period": "4 Weeks", "signal": "Hold", "target": "price_number_as_string" },
          { "period": "8 Weeks", "signal": "Sell", "target": "price_number_as_string" }
        ]
      }
    `;

    const result = await model.generateContent(prompt);
    let text = result.response.text();
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    const prediction = JSON.parse(text);
    res.json(prediction);
  } catch (error) {
    console.error('Error generating AI prediction:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/portfolio/sync', (req, res) => {
  // Mock GitHub integration
  setTimeout(() => res.json({ success: true, message: 'Synced to GitHub Gist successfully' }), 1000);
});

// Serve frontend in production
app.use(express.static(path.join(__dirname, 'client/dist')));
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
