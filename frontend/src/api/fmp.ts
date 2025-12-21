export interface FMPSearchResult {
  symbol: string;
  name: string;
  currency: string;
  stockExchange: string;
  exchangeShortName: string;
}

export interface FMPCompanyProfile {
  symbol: string;
  price: number;
  beta: number;
  volAvg: number;
  mktCap: number;
  lastDiv: number;
  range: string;
  changes: number;
  companyName: string;
  currency: string;
  cik: string;
  isin: string;
  cusip: string;
  exchange: string;
  sector: string;
  industry: string;
  website: string;
  description: string;
  ceo: string;
  image: string;
}

export interface FMP13FHolding {
  assetCategory: string;
  cusip: string;
  description: string;
  isin: string;
  shares: number;
  soleVoting: number;
  sharedVoting: number;
  noneVoting: number;
  value: number;
  percentPortfolio: number;
  percentSharesOut: number;
  name: string;
  titleOfClass: string;
}

export interface FMP13F {
  filingDate: string;
  acceptanceTime: string;
  periodOfReport: string;
  cik: string;
  company: string;
  holdings?: FMP13FHolding[]; // Note: Our backend might wrap this differently, let's verify format
}

// Use VITE_API_BASE_URL if defined, otherwise fallback to localhost
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const fetchApi = async <T>(endpoint: string): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

export const searchFMPCompany = async (query: string): Promise<FMPSearchResult[]> => {
  return fetchApi<FMPSearchResult[]>(`/api/fmp/search?q=${encodeURIComponent(query)}`);
};

export const getFMPProfile = async (symbol: string): Promise<FMPCompanyProfile> => {
  return fetchApi<FMPCompanyProfile>(`/api/fmp/profile/${symbol}`);
};

export const getFMP13F = async (cik: string, date: string): Promise<FMP13F[]> => {
  return fetchApi<FMP13F[]>(`/api/fmp/13f/${cik}?date=${date}`);
};
