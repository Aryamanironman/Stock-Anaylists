import React from 'react';
import { Activity, BarChart, TrendingUp, Compass, Settings } from 'lucide-react';

export default function IndicatorsPanel({ data, loading, symbol }) {
  if (loading) {
    return (
      <div className="sidebar-section">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="glass-card loading-skeleton" style={{ height: '150px' }} />
        ))}
      </div>
    );
  }

  const { indicators, currentPrice, changePct, volume, high, low } = data;
  const isPositive = changePct >= 0;

  return (
    <div className="sidebar-section">
      {/* Price Stats */}
      <div className="glass-card">
        <h3 className="flex items-center gap-2 mb-4 text-muted border-b pb-2" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <Activity size={18} /> Price Stats
        </h3>
        <div className="flex justify-between items-end mb-4">
          <div>
            <span className="text-3xl font-bold">${currentPrice?.toFixed(2)}</span>
            <div className={`flex items-center gap-1 ${isPositive ? 'text-green' : 'text-red'}`}>
              <TrendingUp size={16} className={isPositive ? '' : 'transform rotate-180'} />
              <span className="font-semibold">{isPositive ? '+' : ''}{changePct?.toFixed(2)}%</span>
            </div>
          </div>
          <div className="text-right text-sm text-muted">
            <div>Vol: {(volume / 1000000).toFixed(2)}M</div>
            <div>H: ${high?.toFixed(2)}</div>
            <div>L: ${low?.toFixed(2)}</div>
          </div>
        </div>
      </div>

      {/* RSI Gauge */}
      <div className="glass-card flex-col flex">
        <h3 className="flex items-center gap-2 mb-4 text-muted border-b pb-2" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <Compass size={18} /> RSI (14)
        </h3>
        <div className="relative h-4 w-full bg-gray-800 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="absolute inset-y-0 left-0 bg-primary transition-all duration-500 rounded-full" style={{ width: `${indicators?.rsi || 50}%`, background: `linear-gradient(90deg, #ef4444 0%, #eab308 50%, #10b981 100%)` }} />
          <div className="absolute top-0 bottom-0 left-[30%] w-0.5 bg-white opacity-50 z-10" />
          <div className="absolute top-0 bottom-0 left-[70%] w-0.5 bg-white opacity-50 z-10" />
        </div>
        <div className="flex justify-between text-xs text-muted mt-2">
          <span>Oversold (30)</span>
          <span className="font-bold text-white">{indicators?.rsi?.toFixed(2) || 'N/A'}</span>
          <span>Overbought (70)</span>
        </div>
      </div>

      {/* MACD Card */}
      <div className="glass-card flex-col flex">
        <h3 className="flex items-center gap-2 mb-4 text-muted border-b pb-2" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <BarChart size={18} /> MACD (12, 26, 9)
        </h3>
        <div className="flex justify-between items-center bg-black/20 p-3 rounded-lg border border-white/5">
          <div className="text-center">
            <div className="text-sm text-muted">MACD</div>
            <div className="font-bold font-mono">{indicators?.macd?.macd?.toFixed(3) || '0.000'}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted">Signal</div>
            <div className="font-bold font-mono">{indicators?.macd?.signal?.toFixed(3) || '0.000'}</div>
          </div>
          <div className="text-center">
            <div className="text-sm text-muted">Hist</div>
            <div className={`font-bold font-mono ${indicators?.macd?.histogram > 0 ? 'text-green' : 'text-red'}`}>
              {indicators?.macd?.histogram?.toFixed(3) || '0.000'}
            </div>
          </div>
        </div>
      </div>

      {/* Moving Averages */}
      <div className="glass-card">
        <h3 className="flex items-center gap-2 mb-4 text-muted border-b pb-2" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <TrendingUp size={18} /> Moving Averages
        </h3>
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center p-2 rounded bg-black/20">
            <span className="text-sm text-muted">SMA 20</span>
            <span className="font-bold">${indicators?.sma20?.toFixed(2) || '0.00'}</span>
          </div>
          <div className="flex justify-between items-center p-2 rounded bg-black/20">
            <span className="text-sm text-muted">SMA 50</span>
            <span className="font-bold">${indicators?.sma50?.toFixed(2) || '0.00'}</span>
          </div>
          <div className="flex justify-between items-center p-2 rounded bg-black/20">
            <span className="text-sm text-muted">SMA 200</span>
            <span className="font-bold">${indicators?.sma200?.toFixed(2) || '0.00'}</span>
          </div>
        </div>
      </div>

      {/* Bollinger Bands */}
      <div className="glass-card">
        <h3 className="flex items-center gap-2 mb-4 text-muted border-b pb-2" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <Settings size={18} /> Bollinger Bands
        </h3>
        <div className="flex flex-col gap-2 relative">
          <div className="flex justify-between text-xs text-muted mb-1">
            <span>Lower</span>
            <span>Middle</span>
            <span>Upper</span>
          </div>
          <div className="h-2 w-full bg-black/30 rounded-full relative">
            <div className="absolute top-0 bottom-0 bg-white/20 rounded-full" style={{ left: '20%', right: '20%' }} />
            <div className="absolute top-[-4px] w-3 h-3 bg-primary rounded-full" style={{ left: '50%', transform: 'translateX(-50%)', boxShadow: '0 0 10px #4F46E5' }} />
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="font-mono">${indicators?.bb?.lower?.toFixed(2) || '0'}</span>
            <span className="font-mono text-muted">${indicators?.bb?.middle?.toFixed(2) || '0'}</span>
            <span className="font-mono">${indicators?.bb?.upper?.toFixed(2) || '0'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
