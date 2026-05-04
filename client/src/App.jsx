import { useState, useEffect } from 'react';
import Header from './components/Header';
import StockSelector from './components/StockSelector';
import ChartContainer from './components/ChartContainer';
import IndicatorsPanel from './components/IndicatorsPanel';
import AIInsightsCard from './components/AIInsightsCard';
import PaperTrading from './components/PaperTrading';
import Footer from './components/Footer';

function App() {
  const [selectedStock, setSelectedStock] = useState({ symbol: 'AAPL', name: 'Apple Inc.' });
  const [timeframe, setTimeframe] = useState('1d');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    history: [],
    indicators: null,
    currentPrice: 0,
    changePct: 0,
    high: 0,
    low: 0,
    volume: 0,
  });
  const [aiInsights, setAiInsights] = useState(null);
  
  // Paper Trading State
  const [portfolio, setPortfolio] = useState({
    cash: 100000,
    holdings: [] // {symbol, shares, avgPrice}
  });
  const [tradeHistory, setTradeHistory] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchStockData = async (symbol, tf) => {
    setLoading(true);
    try {
      // Setup the API endpoint
      const response = await fetch(`/api/stock/${symbol}?timeframe=${tf}`);
      if (!response.ok) throw new Error('Network response was not ok');
      const result = await response.json();
      
      setData({
        history: result.history,
        indicators: result.indicators,
        currentPrice: result.currentPrice,
        changePct: result.changePct,
        high: result.high,
        low: result.low,
        volume: result.volume,
      });

      // Fetch AI Insights
      const aiResponse = await fetch('/api/ai/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          symbol,
          timeframe: tf,
          currentPrice: result.currentPrice,
          indicators: result.indicators
        }),
      });
      if (aiResponse.ok) {
        const aiResult = await aiResponse.json();
        setAiInsights(aiResult);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockData(selectedStock.symbol, timeframe);
    // Real-time updates every 30 seconds
    const interval = setInterval(() => {
      fetchStockData(selectedStock.symbol, timeframe);
    }, 30000);
    return () => clearInterval(interval);
  }, [selectedStock.symbol, timeframe]);

  const handleTrade = (type, shares, price, symbol) => {
    if (shares <= 0 || !price) return;
    const total = shares * price;
    
    if (type === 'BUY') {
      if (portfolio.cash < total) {
        showToast('Insufficient funds');
        return;
      }
      
      const existingHolding = portfolio.holdings.find(h => h.symbol === symbol);
      let newHoldings = [...portfolio.holdings];
      
      if (existingHolding) {
        const totalValue = existingHolding.shares * existingHolding.avgPrice + total;
        const newShares = existingHolding.shares + shares;
        existingHolding.avgPrice = totalValue / newShares;
        existingHolding.shares = newShares;
      } else {
        newHoldings.push({ symbol, shares, avgPrice: price });
      }
      
      setPortfolio({
        ...portfolio,
        cash: portfolio.cash - total,
        holdings: newHoldings
      });
      
    } else {
      // SELL
      const existingHolding = portfolio.holdings.find(h => h.symbol === symbol);
      if (!existingHolding || existingHolding.shares < shares) {
        showToast('Insufficient shares');
        return;
      }
      
      let newHoldings = portfolio.holdings.map(h => {
        if (h.symbol === symbol) {
          return { ...h, shares: h.shares - shares };
        }
        return h;
      }).filter(h => h.shares > 0);
      
      setPortfolio({
        ...portfolio,
        cash: portfolio.cash + total,
        holdings: newHoldings
      });
    }

    // Add to history
    const trade = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      symbol,
      action: type,
      shares,
      price,
      total,
      // PnL only if sell
      pnl: type === 'SELL' ? (price - portfolio.holdings.find(h => h.symbol === symbol).avgPrice) * shares : 0
    };
    
    setTradeHistory([trade, ...tradeHistory]);
    showToast(`${type === 'BUY' ? 'Bought' : 'Sold'} ${shares} ${symbol} for $${total.toLocaleString()}`);
  };

  return (
    <div className="app-container">
      <Header portfolio={portfolio} onSelectStock={setSelectedStock} />
      
      <div className="main-content">
        <div className="chart-section">
          <StockSelector selectedStock={selectedStock} />
          
          <ChartContainer 
            data={data.history} 
            loading={loading} 
            timeframe={timeframe} 
            onTimeframeChange={setTimeframe} 
            symbol={selectedStock.symbol}
          />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <AIInsightsCard insights={aiInsights} loading={loading} />
            <PaperTrading 
              stock={selectedStock} 
              currentPrice={data.currentPrice} 
              portfolio={portfolio}
              onTrade={handleTrade}
              history={tradeHistory}
            />
          </div>
        </div>
        
        <div className="sidebar-section">
          <IndicatorsPanel data={data} loading={loading} symbol={selectedStock.symbol} />
        </div>
      </div>
      
      <Footer tradeHistory={tradeHistory} />

      {toastMessage && (
        <div className="toast">
          <svg className="text-green" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
