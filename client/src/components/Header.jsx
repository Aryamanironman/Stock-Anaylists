import React from 'react';
import { TrendingUp, Moon, Wallet } from 'lucide-react';
import StockSearch from './StockSearch';

export default function Header({ portfolio, onSelectStock }) {
  return (
    <header className="header">
      <div className="flex items-center gap-2">
        <TrendingUp className="text-primary" size={28} />
        <h1 className="text-2xl font-bold text-gradient m-0">AI Stock Pro</h1>
      </div>
      
      <div className="flex items-center gap-6">
        <StockSearch onSelect={onSelectStock} />
        
        <div className="flex items-center gap-4">
          <div className="glass-card flex items-center gap-2" style={{ padding: '0.4rem 1rem', borderRadius: '20px' }}>
            <Wallet size={16} className="text-green" />
            <span className="font-semibold text-base">${portfolio.cash.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          
          <button className="btn-outline flex items-center justify-center p-2" style={{ borderRadius: '50%' }}>
            <Moon size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
