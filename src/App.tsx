import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getCurrentBitcoinPrice, BitcoinPrice } from './services/bitcoinService';
import { PriceDisplay } from './components/PriceDisplay';
import { PriceChart } from './components/PriceChart';
import { PriceAlerts } from './components/PriceAlerts';

function App() {
  const [bitcoinData, setBitcoinData] = useState<BitcoinPrice | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadBitcoinData();

    const interval = setInterval(() => {
      loadBitcoinData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadBitcoinData = async (background = false) => {
    try {
      if (!background) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      const data = await getCurrentBitcoinPrice();
      setBitcoinData(data);
    } catch (error) {
      console.error('Error loading Bitcoin data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadBitcoinData(true);
  };

  if (loading || !bitcoinData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading Bitcoin data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Bitcoin Tracker</h1>
            <p className="text-gray-600">Real-time price monitoring and alerts</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-md disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2">
            <PriceDisplay
              price={bitcoinData.usd}
              change24h={bitcoinData.usd_24h_change}
              volume24h={bitcoinData.usd_24h_vol}
              marketCap={bitcoinData.usd_market_cap}
            />
          </div>
          <div className="lg:col-span-1">
            <PriceAlerts currentPrice={bitcoinData.usd} />
          </div>
        </div>

        <div className="mb-6">
          <PriceChart currentPrice={bitcoinData.usd} />
        </div>

        <footer className="text-center text-gray-500 text-sm py-6">
          <p>Data provided by CoinGecko API • Auto-refreshes every 30 seconds</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
