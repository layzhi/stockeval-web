
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export interface YahooCandle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface YahooHistory {
  symbol: string;
  candles: YahooCandle[];
  note?: string;
}

export interface YahooQuote {
    symbol: string;
    price: number;
    change: number;
    change_percent: number;
    volume: number;
    prev_close: number;
    open: number;
    high: number;
    low: number;
    market_cap: number;
    pe: number;
    eps: number;
    fifty_two_high: number;
    fifty_two_low: number;
}

export const fetchYahooHistory = async (
  symbol: string, 
  range: string = '1mo', 
  interval: string = '1d'
): Promise<YahooHistory> => {
  const response = await fetch(`${API_BASE_URL}/api/yahoo/history/${symbol}?range=${range}&interval=${interval}`);
  if (!response.ok) {
     const error = await response.json().catch(() => ({}));
     throw new Error(error.error || `Error fetching Yahoo data: ${response.statusText}`);
  }
  return response.json();
};

export const fetchYahooQuote = async (symbol: string): Promise<YahooQuote> => {
   const response = await fetch(`${API_BASE_URL}/api/yahoo/quote/${symbol}`);
   if (!response.ok) {
        throw new Error(`Error fetching Yahoo quote: ${response.statusText}`);
   }
   return response.json();
};
