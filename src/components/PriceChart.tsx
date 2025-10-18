import { useEffect, useState } from 'react';
import { getHistoricalPrices, HistoricalPrice, formatPrice } from '../services/bitcoinService';
import { TrendingUp } from 'lucide-react';

interface PriceChartProps {
  currentPrice: number;
}

export function PriceChart({ currentPrice }: PriceChartProps) {
  const [historicalData, setHistoricalData] = useState<HistoricalPrice[]>([]);
  const [selectedDays, setSelectedDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState<HistoricalPrice | null>(null);

  useEffect(() => {
    loadHistoricalData();
  }, [selectedDays]);

  const loadHistoricalData = async () => {
    try {
      setLoading(true);
      const data = await getHistoricalPrices(selectedDays);
      setHistoricalData(data);
    } catch (error) {
      console.error('Error loading historical data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg p-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-32 mb-4"></div>
        <div className="h-64 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (historicalData.length === 0) {
    return null;
  }

  const prices = historicalData.map(d => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice;

  const points = historicalData.map((data, index) => {
    const x = (index / (historicalData.length - 1)) * 100;
    const y = 100 - ((data.price - minPrice) / priceRange) * 100;
    return { x, y, data };
  });

  const pathData = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
    .join(' ');

  const isPositive = historicalData[historicalData.length - 1].price > historicalData[0].price;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-orange-500" />
          Price Chart
        </h2>
        <div className="flex gap-2">
          {[7, 30, 90].map((days) => (
            <button
              key={days}
              onClick={() => setSelectedDays(days)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedDays === days
                  ? 'bg-orange-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {days}D
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <div className="mb-4 text-center">
          <div className="text-3xl font-bold text-gray-900">
            {formatPrice(hoveredPoint?.price || currentPrice)}
          </div>
          {hoveredPoint && (
            <div className="text-sm text-gray-500 mt-1">
              {new Date(hoveredPoint.timestamp).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
          )}
        </div>

        <div className="relative h-64 bg-gradient-to-b from-orange-50 to-white rounded-xl p-4">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="w-full h-full"
            onMouseLeave={() => setHoveredPoint(null)}
          >
            <defs>
              <linearGradient id="priceGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity="0.3" />
                <stop offset="100%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              d={`${pathData} L 100 100 L 0 100 Z`}
              fill="url(#priceGradient)"
            />

            <path
              d={pathData}
              fill="none"
              stroke={isPositive ? '#10b981' : '#ef4444'}
              strokeWidth="0.5"
              vectorEffect="non-scaling-stroke"
              className="drop-shadow-lg"
            />

            {points.map((point, index) => (
              <circle
                key={index}
                cx={point.x}
                cy={point.y}
                r="1"
                fill={isPositive ? '#10b981' : '#ef4444'}
                className="cursor-pointer hover:r-2 transition-all"
                onMouseEnter={() => setHoveredPoint(point.data)}
              />
            ))}
          </svg>
        </div>

        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>
            {new Date(historicalData[0].timestamp).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
          <span>
            {new Date(historicalData[historicalData.length - 1].timestamp).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>
      </div>
    </div>
  );
}
