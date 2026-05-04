import { useEffect, useRef, useState } from 'react';
import { createChart } from 'lightweight-charts';
import { Activity, Type, BarChart2 } from 'lucide-react';

const timeframes = ['5m', '10m', '15m', '30m', '1h', '1d'];

export default function ChartContainer({ data, loading, timeframe, onTimeframeChange, symbol }) {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const volumeSeriesRef = useRef(null);
  const [chartType, setChartType] = useState('candlestick'); // candlestick, line, area

  useEffect(() => {
    if (!chartContainerRef.current) return;

    if (!chartRef.current) {
      const chart = createChart(chartContainerRef.current, {
        layout: {
          background: { type: 'solid', color: 'transparent' },
          textColor: '#94a3b8',
        },
        grid: {
          vertLines: { color: 'rgba(255, 255, 255, 0.05)' },
          horzLines: { color: 'rgba(255, 255, 255, 0.05)' },
        },
        crosshair: {
          mode: 1, // Magnet
          vertLine: {
            color: 'rgba(255, 255, 255, 0.4)',
            width: 1,
            style: 1,
            labelBackgroundColor: '#4F46E5',
          },
          horzLine: {
            color: 'rgba(255, 255, 255, 0.4)',
            width: 1,
            style: 1,
            labelBackgroundColor: '#4F46E5',
          },
        },
        timeScale: {
          borderColor: 'rgba(255, 255, 255, 0.1)',
          timeVisible: true,
          secondsVisible: false,
        },
        rightPriceScale: {
          borderColor: 'rgba(255, 255, 255, 0.1)',
        },
        autoSize: true,
      });

      chartRef.current = chart;

      volumeSeriesRef.current = chart.addHistogramSeries({
        color: '#26a69a',
        priceFormat: { type: 'volume' },
        priceScaleId: '',
        scaleMargins: { top: 0.8, bottom: 0 },
      });
    }

    const chart = chartRef.current;
    if (seriesRef.current) {
      chart.removeSeries(seriesRef.current);
    }

    if (chartType === 'candlestick') {
      seriesRef.current = chart.addCandlestickSeries({
        upColor: '#10b981',
        downColor: '#ef4444',
        borderVisible: false,
        wickUpColor: '#10b981',
        wickDownColor: '#ef4444',
      });
    } else if (chartType === 'line') {
      seriesRef.current = chart.addLineSeries({
        color: '#4F46E5',
        lineWidth: 2,
      });
    } else {
      seriesRef.current = chart.addAreaSeries({
        topColor: 'rgba(79, 70, 229, 0.5)',
        bottomColor: 'rgba(79, 70, 229, 0.05)',
        lineColor: '#4F46E5',
        lineWidth: 2,
      });
    }

    if (data && data.length > 0) {
      const formattedData = data.map(d => ({
        time: d.time / 1000,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
        value: d.close,
      }));
      seriesRef.current.setData(formattedData);

      const volumeData = data.map(d => ({
        time: d.time / 1000,
        value: d.volume,
        color: d.close >= d.open ? 'rgba(16, 185, 129, 0.5)' : 'rgba(239, 68, 68, 0.5)',
      }));
      volumeSeriesRef.current.setData(volumeData);
      chart.timeScale().fitContent();
    }

    const handleResize = () => {
      chart.applyOptions({ width: chartContainerRef.current.clientWidth });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data, chartType]);

  return (
    <div className="glass-card chart-section-card">
      <div className="flex justify-between items-center mb-4">
        <div className="timeframe-selector">
          {timeframes.map(tf => (
            <button
              key={tf}
              className={`btn-outline ${timeframe === tf ? 'active' : ''}`}
              onClick={() => onTimeframeChange(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
        
        <div className="toggle-group">
          <button 
            className={`toggle-btn ${chartType === 'candlestick' ? 'active' : ''}`}
            onClick={() => setChartType('candlestick')}
          >
            <BarChart2 size={18} />
          </button>
          <button 
            className={`toggle-btn ${chartType === 'line' ? 'active' : ''}`}
            onClick={() => setChartType('line')}
          >
            <Activity size={18} />
          </button>
          <button 
            className={`toggle-btn ${chartType === 'area' ? 'active' : ''}`}
            onClick={() => setChartType('area')}
          >
            <Type size={18} />
          </button>
        </div>
      </div>

      <div style={{ position: 'relative' }}>
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 backdrop-blur-sm rounded-lg" style={{ width: '100%', height: '500px', position: 'absolute', zIndex: 10 }}>
            <div className="flex flex-col items-center">
              <Activity className="animate-pulse text-primary mb-2" size={32} />
              <span className="font-semibold text-primary">Fetching Market Data...</span>
            </div>
          </div>
        )}
        <div className="chart-container" ref={chartContainerRef} style={{ height: '500px' }} />
      </div>
    </div>
  );
}
