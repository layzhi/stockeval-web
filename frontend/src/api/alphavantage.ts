// Alpha Vantage API Types
export interface Quote {
  symbol: string;
  open: string;
  high: string;
  low: string;
  price: string;
  volume: string;
  latestTradingDay: string;
  previousClose: string;
  change: string;
  changePercent: string;
}

export interface QuoteResponse {
  'Global Quote': {
    '01. symbol': string;
    '02. open': string;
    '03. high': string;
    '04. low': string;
    '05. price': string;
    '06. volume': string;
    '07. latest trading day': string;
    '08. previous close': string;
    '09. change': string;
    '10. change percent': string;
  };
}

export interface SearchMatch {
  '1. symbol': string;
  '2. name': string;
  '3. type': string;
  '4. region': string;
  '5. marketOpen': string;
  '6. marketClose': string;
  '7. timezone': string;
  '8. currency': string;
  '9. matchScore': string;
}

export interface SearchResponse {
  bestMatches: SearchMatch[];
}

export interface CompanyOverview {
  Symbol: string;
  AssetType: string;
  Name: string;
  Description: string;
  CIK: string;
  Exchange: string;
  Currency: string;
  Country: string;
  Sector: string;
  Industry: string;
  MarketCapitalization: string;
  PERatio: string;
  PEGRatio: string;
  BookValue: string;
  DividendPerShare: string;
  DividendYield: string;
  EPS: string;
  Beta: string;
  '52WeekHigh': string;
  '52WeekLow': string;
  '50DayMovingAverage': string;
  '200DayMovingAverage': string;
}

export interface TimeSeriesValue {
  date: string;
  value: string;
}

export interface EconomicData {
  name: string;
  interval: string;
  unit: string;
  data: TimeSeriesValue[];
}

export interface CommodityData {
  name: string;
  interval: string;
  unit: string;
  data: TimeSeriesValue[];
}

export interface ExchangeRate {
  'Realtime Currency Exchange Rate': {
    '1. From_Currency Code': string;
    '2. From_Currency Name': string;
    '3. To_Currency Code': string;
    '4. To_Currency Name': string;
    '5. Exchange Rate': string;
    '6. Last Refreshed': string;
    '7. Time Zone': string;
    '8. Bid Price': string;
    '9. Ask Price': string;
  };
}

// Use VITE_API_BASE_URL if defined, otherwise fallback to localhost
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// Helper function for API calls
const fetchApi = async <T>(endpoint: string): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

// ===== Core Stocks APIs =====

export const fetchStockQuote = async (symbol: string): Promise<QuoteResponse> => {
  return fetchApi(`/api/alphavantage/stocks/quote/${symbol}`);
};

export const fetchStockIntraday = async (
  symbol: string,
  interval: string = '5min',
  adjusted: boolean = true
): Promise<any> => {
  return fetchApi(
    `/api/alphavantage/stocks/intraday/${symbol}?interval=${interval}&adjusted=${adjusted}`
  );
};

export const fetchStockDaily = async (
  symbol: string,
  adjusted: boolean = true,
  outputSize: string = ''
): Promise<any> => {
  const params = new URLSearchParams({ adjusted: String(adjusted) });
  if (outputSize) params.append('outputsize', outputSize);
  return fetchApi(`/api/alphavantage/stocks/daily/${symbol}?${params}`);
};

export const fetchStockWeekly = async (symbol: string, adjusted: boolean = true): Promise<any> => {
  return fetchApi(`/api/alphavantage/stocks/weekly/${symbol}?adjusted=${adjusted}`);
};

export const fetchStockMonthly = async (symbol: string, adjusted: boolean = true): Promise<any> => {
  return fetchApi(`/api/alphavantage/stocks/monthly/${symbol}?adjusted=${adjusted}`);
};

export const searchSymbols = async (keywords: string): Promise<SearchResponse> => {
  return fetchApi(`/api/alphavantage/stocks/search?keywords=${encodeURIComponent(keywords)}`);
};

// ===== Options APIs =====

export const fetchRealtimeOptions = async (
  symbol: string,
  requireGreeks: boolean = false
): Promise<any> => {
  return fetchApi(
    `/api/alphavantage/options/realtime/${symbol}?require_greeks=${requireGreeks}`
  );
};

export const fetchHistoricalOptions = async (symbol: string, date: string = ''): Promise<any> => {
  const query = date ? `?date=${date}` : '';
  return fetchApi(`/api/alphavantage/options/historical/${symbol}${query}`);
};

// ===== Fundamentals APIs =====

export const fetchCompanyOverview = async (symbol: string): Promise<CompanyOverview> => {
  return fetchApi(`/api/alphavantage/fundamentals/overview/${symbol}`);
};

export const fetchIncomeStatement = async (symbol: string): Promise<any> => {
  return fetchApi(`/api/alphavantage/fundamentals/income/${symbol}`);
};

export const fetchBalanceSheet = async (symbol: string): Promise<any> => {
  return fetchApi(`/api/alphavantage/fundamentals/balance/${symbol}`);
};

export const fetchCashFlow = async (symbol: string): Promise<any> => {
  return fetchApi(`/api/alphavantage/fundamentals/cashflow/${symbol}`);
};

export const fetchEarnings = async (symbol: string): Promise<any> => {
  return fetchApi(`/api/alphavantage/fundamentals/earnings/${symbol}`);
};

// ===== Commodities APIs =====

export const fetchCommodity = async (
  commodity: string,
  interval: string = 'monthly'
): Promise<CommodityData> => {
  return fetchApi(`/api/alphavantage/commodities/${commodity}?interval=${interval}`);
};

// ===== Economic Indicators APIs =====

export const fetchEconomicIndicator = async (
  indicator: string,
  interval?: string,
  maturity?: string
): Promise<EconomicData> => {
  const params = new URLSearchParams();
  if (interval) params.append('interval', interval);
  if (maturity) params.append('maturity', maturity);
  const query = params.toString() ? `?${params}` : '';
  return fetchApi(`/api/alphavantage/economic/${indicator}${query}`);
};

// ===== Technical Indicators APIs =====

export const fetchTechnicalIndicator = async (
  indicator: string,
  symbol: string,
  interval: string = 'daily',
  timePeriod: string = '10',
  seriesType: string = 'close'
): Promise<any> => {
  const params = new URLSearchParams({
    interval,
    time_period: timePeriod,
    series_type: seriesType,
  });
  return fetchApi(`/api/alphavantage/technical/${indicator}/${symbol}?${params}`);
};

// ===== Crypto APIs =====

export const fetchCryptoExchangeRate = async (
  fromCurrency: string,
  toCurrency: string
): Promise<ExchangeRate> => {
  return fetchApi(`/api/alphavantage/crypto/rate?from=${fromCurrency}&to=${toCurrency}`);
};

export const fetchCryptoDaily = async (
  symbol: string,
  market: string = 'USD'
): Promise<any> => {
  return fetchApi(`/api/alphavantage/crypto/daily/${symbol}?market=${market}`);
};

export const fetchCryptoWeekly = async (
  symbol: string,
  market: string = 'USD'
): Promise<any> => {
  return fetchApi(`/api/alphavantage/crypto/weekly/${symbol}?market=${market}`);
};

export const fetchCryptoMonthly = async (
  symbol: string,
  market: string = 'USD'
): Promise<any> => {
  return fetchApi(`/api/alphavantage/crypto/monthly/${symbol}?market=${market}`);
};
