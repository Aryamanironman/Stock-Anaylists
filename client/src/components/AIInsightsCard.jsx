import React from 'react';
import { Sparkles, Brain, AlertTriangle, ChevronDown } from 'lucide-react';

export default function AIInsightsCard({ insights, loading }) {
  if (loading || !insights) {
    return (
      <div className="glass-card" style={{ minHeight: '300px' }}>
        <h3 className="flex items-center gap-2 mb-4 text-gradient font-bold text-xl border-b pb-2" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <Sparkles size={20} className="text-secondary" /> Gemini Pro Insights
        </h3>
        <div className="flex flex-col items-center justify-center h-48 gap-4">
          <Brain className="animate-pulse text-secondary" size={40} />
          <p className="text-muted italic">Analyzing market patterns...</p>
        </div>
      </div>
    );
  }

  const { signal, confidence, explanation, multiTimeframe, riskLevel, riskReason } = insights;
  
  const getBadgeClass = (sig) => {
    const s = sig.toUpperCase();
    if (s.includes('BUY')) return 'badge buy';
    if (s.includes('SELL')) return 'badge sell';
    return 'badge hold';
  };

  const getRiskColor = (risk) => {
    switch(risk.toLowerCase()) {
      case 'low': return 'text-green';
      case 'medium': return 'text-yellow-500';
      case 'high': return 'text-red';
      default: return 'text-muted';
    }
  };

  return (
    <div className="glass-card flex flex-col gap-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-secondary opacity-10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary opacity-10 rounded-full blur-3xl" />
      
      <div className="flex justify-between items-center border-b pb-2 z-10" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
        <h3 className="flex items-center gap-2 text-gradient font-bold text-xl m-0">
          <Sparkles size={20} className="text-secondary" /> Gemini Pro Analysis
        </h3>
        <span className={getBadgeClass(signal)} style={{ fontSize: '0.875rem', padding: '0.35rem 0.75rem' }}>
          {signal}
        </span>
      </div>

      <div className="flex gap-4 items-center z-10">
        <div className="relative w-24 h-24 flex items-center justify-center">
          <svg viewBox="0 0 36 36" className="w-full h-full rotate-[-90deg]">
            <path
              className="text-gray-700 stroke-current"
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              strokeWidth="3"
            />
            <path
              className="text-secondary stroke-current"
              strokeDasharray={`${confidence}, 100`}
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              strokeWidth="3"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold">{confidence}%</span>
            <span className="text-[10px] text-muted uppercase">Confidence</span>
          </div>
        </div>
        
        <div className="flex-1">
          <p className="text-sm text-gray-300 leading-relaxed m-0 italic">"{explanation}"</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-2 z-10">
        {multiTimeframe.map((mt, idx) => (
          <div key={idx} className="bg-black/20 p-2 rounded-lg border border-white/5 flex flex-col items-center">
            <span className="text-xs text-muted font-semibold">{mt.period}</span>
            <span className={`text-sm font-bold ${getBadgeClass(mt.signal).includes('buy') ? 'text-green' : getBadgeClass(mt.signal).includes('sell') ? 'text-red' : 'text-yellow-500'}`}>{mt.signal}</span>
            <span className="text-xs font-mono mt-1">${mt.target}</span>
          </div>
        ))}
      </div>

      <div className="bg-black/30 p-3 rounded-lg border border-red-500/20 flex gap-3 mt-2 z-10">
        <AlertTriangle size={24} className={getRiskColor(riskLevel)} />
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold uppercase">Risk Level:</span>
            <span className={`text-sm font-bold uppercase ${getRiskColor(riskLevel)}`}>{riskLevel}</span>
          </div>
          <p className="text-xs text-muted m-0 mt-1">{riskReason}</p>
        </div>
      </div>
    </div>
  );
}
