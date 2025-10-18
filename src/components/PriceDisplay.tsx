import { ArrowUp, ArrowDown, TrendingUp, DollarSign, Activity } from 'lucide-react';
import { formatPrice, formatLargeNumber } from '../services/bitcoinService';

interface PriceDisplayProps {
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
}

export function PriceDisplay({ price, change24h, volume24h, marketCap }: PriceDisplayProps) {
  const isPositive = change24h >= 0;

  return (
    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl shadow-xl p-8 text-white">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
          <TrendingUp className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Bitcoin</h1>
          <p className="text-orange-100">BTC</p>
        </div>
      </div>

      <div className="mb-6">
        <div className="text-5xl font-bold mb-2">{formatPrice(price)}</div>
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-1 px-3 py-1 rounded-full ${
              isPositive ? 'bg-green-500/30' : 'bg-red-500/30'
            }`}
          >
            {isPositive ? (
              <ArrowUp className="w-4 h-4" />
            ) : (
              <ArrowDown className="w-4 h-4" />
            )}
            <span className="font-semibold">
              {Math.abs(change24h).toFixed(2)}%
            </span>
          </div>
          <span className="text-orange-100">24h change</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          icon={<DollarSign className="w-5 h-5" />}
          label="Market Cap"
          value={formatLargeNumber(marketCap)}
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          label="24h Volume"
          value={formatLargeNumber(volume24h)}
        />
      </div>
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <div className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-orange-100 mb-1">
        {icon}
        <span className="text-sm">{label}</span>
      </div>
      <div className="text-xl font-bold">{value}</div>
    </div>
  );
}
