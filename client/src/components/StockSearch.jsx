import { useState, useRef, useEffect } from 'react';
import { Search, Star } from 'lucide-react';

const popularStocks = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corporation' },
  { symbol: 'GOOGL', name: 'Alphabet Inc.' },
  { symbol: 'TSLA', name: 'Tesla, Inc.' },
  { symbol: 'AMZN', name: 'Amazon.com, Inc.' },
  { symbol: 'META', name: 'Meta Platforms, Inc.' },
  { symbol: 'NFLX', name: 'Netflix, Inc.' }
];

export default function StockSearch({ onSelect }) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsFocused(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = popularStocks.filter(s => 
    s.symbol.toLowerCase().includes(query.toLowerCase()) || 
    s.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="relative" ref={wrapperRef} style={{ width: '300px' }}>
      <div className="flex items-center" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '0.4rem 0.8rem' }}>
        <Search size={16} className="text-muted mr-2" />
        <input 
          type="text" 
          placeholder="Search stocks..." 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          style={{ background: 'transparent', border: 'none', padding: 0, boxShadow: 'none', fontSize: '0.9rem' }}
        />
      </div>
      
      {isFocused && (query || filtered.length > 0) && (
        <div className="search-dropdown" style={{ width: '100%', position: 'absolute', top: '100%', left: 0 }}>
          {filtered.map(stock => (
            <div 
              key={stock.symbol} 
              className="search-item flex justify-between items-center"
              onClick={() => {
                onSelect(stock);
                setQuery('');
                setIsFocused(false);
              }}
            >
              <span className="font-bold">{stock.symbol}</span>
              <span className="text-sm text-muted">{stock.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
