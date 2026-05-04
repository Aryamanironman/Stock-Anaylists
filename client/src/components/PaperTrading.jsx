import React, { useState } from 'react';
import { DollarSign, Briefcase, Activity } from 'lucide-react';

export default function PaperTrading({ stock, currentPrice, portfolio, onTrade, history }) {
  const [tab, setTab] = useState('Market'); // Market, Limit
  const [action, setAction] = useState('BUY'); // BUY, SELL
  const [shares, setShares] = useState(10);
  
  const total = shares * currentPrice;
  const holding = portfolio.holdings.find(h => h.symbol === stock.symbol);
  
  return (
    <div className="glass-card flex flex-col gap-4">
      <div className="flex justify-between items-center border-b pb-2" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
        <h3 className="flex items-center gap-2 text-xl font-bold m-0"><Briefcase size={20} className="text-primary" /> Trade {stock.symbol}</h3>
        <div className="text-right">
          <div className="text-lg font-bold">${currentPrice?.toFixed(2)}</div>
          <div className="text-xs text-muted">Market Price</div>
        </div>
      </div>

      <div className="flex bg-black/30 rounded-lg p-1">
        <button 
          className={`flex-1 py-1 px-3 text-sm font-bold rounded-md transition-all ${action === 'BUY' ? 'bg-secondary text-white shadow-lg' : 'text-muted hover:text-white'}`}
          onClick={() => setAction('BUY')}
        >BUY</button>
        <button 
          className={`flex-1 py-1 px-3 text-sm font-bold rounded-md transition-all ${action === 'SELL' ? 'bg-red text-white shadow-lg' : 'text-muted hover:text-white'}`}
          onClick={() => setAction('SELL')}
        >SELL</button>
      </div>

      <div className="flex gap-4">
        <button className={`flex-1 pb-1 font-semibold text-sm border-b-2 transition-all ${tab === 'Market' ? 'border-primary text-white' : 'border-transparent text-muted hover:text-white'}`}
          onClick={() => setTab('Market')}>Market Order</button>
        <button className={`flex-1 pb-1 font-semibold text-sm border-b-2 transition-all ${tab === 'Limit' ? 'border-primary text-white' : 'border-transparent text-muted hover:text-white'}`}
          onClick={() => setTab('Limit')}>Limit Order</button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-white/5">
          <span className="text-muted text-sm">Shares</span>
          <div className="flex items-center gap-3">
            <button className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold" onClick={() => setShares(Math.max(1, shares - 1))}>-</button>
            <input 
              type="number" 
              value={shares} 
              onChange={(e) => setShares(Number(e.target.value))}
              className="w-16 text-center bg-transparent border-none p-0 focus:ring-0 text-xl font-bold"
              min="1"
            />
            <button className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold" onClick={() => setShares(shares + 1)}>+</button>
          </div>
        </div>

        {tab === 'Limit' && (
          <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-white/5">
            <span className="text-muted text-sm">Limit Price</span>
            <div className="flex items-center gap-1 font-mono text-lg">
              <span className="text-muted">$</span>
              <input type="number" defaultValue={(currentPrice * 0.98).toFixed(2)} className="w-24 bg-transparent border-none p-0 text-right focus:ring-0 text-xl font-bold" />
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mt-2 px-1">
          <span className="text-sm font-semibold">Estimated Total</span>
          <span className="text-lg font-bold text-gradient">${(total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>

        <button 
          className="btn-gradient w-full py-3 mt-2 text-lg" 
          onClick={() => onTrade(action, shares, currentPrice, stock.symbol)}
        >
          {action} {shares} {stock.symbol}
        </button>

        <div className="flex justify-between text-xs text-muted mt-2 px-1 border-t border-white/10 pt-3">
          <span>Buying Power: <strong className="text-white">${portfolio.cash.toLocaleString()}</strong></span>
          <span>Shares Owned: <strong className="text-white">{holding ? holding.shares : 0}</strong></span>
        </div>
      </div>
    </div>
  );
}
