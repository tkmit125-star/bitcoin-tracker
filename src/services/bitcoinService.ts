export interface BitcoinPrice {
  usd: number;
  usd_24h_change: number;
  usd_24h_vol: number;
  usd_market_cap: number;
  last_updated_at: number;
}

export interface HistoricalPrice {
  timestamp: number;
  price: number;
}

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

export async function getCurrentBitcoinPrice(): Promise<BitcoinPrice> {
  const response = await fetch(
    `${COINGECKO_API}/simple/price?ids=bitcoin&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true&include_last_updated_at=true`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch Bitcoin price');
  }

  const data = await response.json();
  return {
    usd: data.bitcoin.usd,
    usd_24h_change: data.bitcoin.usd_24h_change,
    usd_24h_vol: data.bitcoin.usd_24h_vol,
    usd_market_cap: data.bitcoin.usd_market_cap,
    last_updated_at: data.bitcoin.last_updated_at,
  };
}

export async function getHistoricalPrices(days: number = 7): Promise<HistoricalPrice[]> {
  const response = await fetch(
    `${COINGECKO_API}/coins/bitcoin/market_chart?vs_currency=usd&days=${days}&interval=daily`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch historical prices');
  }

  const data = await response.json();
  return data.prices.map(([timestamp, price]: [number, number]) => ({
    timestamp,
    price,
  }));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatLargeNumber(num: number): string {
  if (num >= 1e12) {
    return `$${(num / 1e12).toFixed(2)}T`;
  }
  if (num >= 1e9) {
    return `$${(num / 1e9).toFixed(2)}B`;
  }
  if (num >= 1e6) {
    return `$${(num / 1e6).toFixed(2)}M`;
  }
  return formatPrice(num);
}
