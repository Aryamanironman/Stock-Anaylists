import { Star } from 'lucide-react';

export default function StockSelector({ selectedStock }) {
  return (
    <div className="glass-card flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
          <img src={`https://logo.clearbit.com/${selectedStock.name.split(' ')[0].toLowerCase()}.com`} alt="" style={{ width: 40, height: 40, borderRadius: '8px', objectFit: 'contain' }} onError={(e) => {e.target.style.display='none'}} />
        </div>
        <div>
          <h2 className="text-2xl font-bold m-0 flex items-center gap-2">
            {selectedStock.symbol} 
            <Star size={20} className="text-secondary cursor-pointer" />
          </h2>
          <p className="text-sm text-muted m-0">{selectedStock.name}</p>
        </div>
      </div>
    </div>
  );
}
