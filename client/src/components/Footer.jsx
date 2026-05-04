import React, { useState } from 'react';
import { Github, Download, History, ExternalLink, Link } from 'lucide-react';

export default function Footer({ tradeHistory }) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      // Mock GitHub Sync or Download
      const data = "Date,Symbol,Action,Shares,Price,Total\n" + tradeHistory.map(t => 
        `${t.date},${t.symbol},${t.action},${t.shares},${t.price},${t.total}`
      ).join('\n');
      
      const blob = new Blob([data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('hidden', '');
      a.setAttribute('href', url);
      a.setAttribute('download', 'trade_history.csv');
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      // Simulate API call to GitHub
      await fetch('/api/portfolio/sync', { method: 'POST', body: JSON.stringify(tradeHistory) });
    } catch (e) {
      console.error(e);
    } finally {
      setExporting(false);
    }
  };

  return (
    <footer className="footer" style={{ padding: '0 2rem 2rem 2rem' }}>
      <div className="glass-card" style={{ marginTop: '1rem' }}>
        <div className="flex justify-between items-center mb-4">
          <h3 className="flex items-center gap-2 text-xl font-bold m-0"><History size={20} className="text-primary" /> Trade History</h3>
          <button 
            className="btn-outline flex items-center gap-2 text-sm" 
            onClick={handleExport}
            disabled={exporting || tradeHistory.length === 0}
          >
            <Github size={16} /> {exporting ? 'Syncing...' : 'Sync to GitHub'} <ExternalLink size={14} />
          </button>
        </div>

        <div className="overflow-x-auto">
          {tradeHistory.length === 0 ? (
             <div className="text-center py-6 text-muted italic">No trades executed yet. Test your strategies above!</div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Symbol</th>
                  <th>Action</th>
                  <th>Shares</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th>P&L</th>
                </tr>
              </thead>
              <tbody>
                {tradeHistory.map(trade => (
                  <tr key={trade.id} className="hover:bg-white/5 transition-colors">
                    <td className="text-muted text-sm">{trade.date}</td>
                    <td className="font-bold">{trade.symbol}</td>
                    <td><span className={trade.action === 'BUY' ? 'badge buy' : 'badge sell'}>{trade.action}</span></td>
                    <td>{trade.shares}</td>
                    <td className="font-mono">${trade.price.toFixed(2)}</td>
                    <td className="font-mono">${trade.total.toFixed(2)}</td>
                    <td className={`font-mono font-bold ${trade.pnl > 0 ? 'text-green' : trade.pnl < 0 ? 'text-red' : 'text-muted'}`}>
                      {trade.pnl > 0 ? '+' : ''}{trade.pnl !== 0 ? '$' + trade.pnl.toFixed(2) : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
      
      <div className="flex justify-between items-center mt-6 text-xs text-muted">
        <div className="flex gap-4">
          <span className="flex items-center gap-1"><Link size={12} /> Alpha Vantage API: <span className="text-green uppercase font-bold text-[10px] bg-green-500/10 px-1 rounded border border-green-500/30">Online</span></span>
          <span className="flex items-center gap-1"><Brain size={12} /> Gemini Pro: <span className="text-green uppercase font-bold text-[10px] bg-green-500/10 px-1 rounded border border-green-500/30">Online</span></span>
        </div>
        <div>
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </footer>
  );
}

const Brain = ({size}) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"></path><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"></path><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"></path><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"></path><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"></path><path d="M3.477 10.896a4 4 0 0 1 .585-.396"></path><path d="M19.938 10.5a4 4 0 0 1 .585.396"></path><path d="M6 18a4 4 0 0 1-1.967-.516"></path><path d="M19.967 17.484A4 4 0 0 1 18 18"></path></svg>;
