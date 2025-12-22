
import { createContext, useContext, useState, type ReactNode } from 'react';
import { 
  type QuoteResponse, 
  type CompanyOverview,
  fetchStockQuote,
  fetchCompanyOverview,
  fetchIncomeStatement,
  fetchBalanceSheet,
  fetchCashFlow
} from '../api/alphavantage';
import { fetchYahooQuote, type YahooQuote } from '../api/yahoo';

interface StockState {
  symbol: string;
  setSymbol: (s: string) => void;
  // Core Data
  quote: QuoteResponse | null;
  yahooQuote: YahooQuote | null; // NEW: Fast Yahoo Data
  overview: CompanyOverview | null;
  // Financials
  income: any;
  balance: any;
  cashFlow: any;
  // Actions
  searchStock: (sym: string) => Promise<void>;
  fetchFinancials: (type: 'income' | 'balance' | 'cash') => Promise<void>;
  reset: () => void;
  // Status
  loadingYahoo: boolean;
  loadingOverview: boolean;
  error: string | null;
}

const StockContext = createContext<StockState | undefined>(undefined);

export const StockProvider = ({ children }: { children: ReactNode }) => {
  const [symbol, setSymbol] = useState('');
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [yahooQuote, setYahooQuote] = useState<YahooQuote | null>(null);
  const [overview, setOverview] = useState<CompanyOverview | null>(null);
  
  const [income, setIncome] = useState<any>(null);
  const [balance, setBalance] = useState<any>(null);
  const [cashFlow, setCashFlow] = useState<any>(null);

  const [loadingYahoo, setLoadingYahoo] = useState(false);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setQuote(null);
    setYahooQuote(null);
    setOverview(null);
    setIncome(null);
    setBalance(null);
    setCashFlow(null);
    setError(null);
  };

  const searchStock = async (sym: string) => {
    if (!sym) return;
    // Reset
    reset(); 
    setError(null);
    setSymbol(sym);

    // 1. Fast Path: Yahoo
    setLoadingYahoo(true);
    fetchYahooQuote(sym)
      .then(yq => {
         setYahooQuote(yq);
         setLoadingYahoo(false);
      })
      .catch(e => {
         console.error("Yahoo Quote failed", e);
         setLoadingYahoo(false);
      });

    // 2. Slow Path: Alpha Vantage
    setLoadingOverview(true);
    try {
       const [q, o] = await Promise.all([
        fetchStockQuote(sym),
        fetchCompanyOverview(sym)
      ]);
      
      const resp = q as any;
      if (resp['Note']) {
         // Rate limit handling (silent or notification)
         console.warn("AV Rate Limit");
      }
      
      setQuote(q);
      setOverview(o);
    } catch (err: any) {
      // Only set main error if BOTH failed? 
      // Ideally we still show partial data.
      console.error("AV Fetch failed", err);
      if (!yahooQuote) setError(err.message || "Failed to fetch stock data");
    } finally {
      setLoadingOverview(false);
    }
  };

  const fetchFinancials = async (type: 'income' | 'balance' | 'cash') => {
    if (!symbol) return;
    // Don't modify loading for background fetch if desired, but here we show loading
    try {
       if (type === 'income' && !income) {
          const res = await fetchIncomeStatement(symbol);
          setIncome(res);
       } else if (type === 'balance' && !balance) {
          const res = await fetchBalanceSheet(symbol);
          setBalance(res);
       } else if (type === 'cash' && !cashFlow) {
          const res = await fetchCashFlow(symbol);
          setCashFlow(res);
       }
    } catch (err: any) {
       console.error("Financial fetch error", err);
       // Don't block whole UI, just log or set minor error
    }
  };

  return (
    <StockContext.Provider value={{
      symbol, setSymbol,
      quote, yahooQuote, overview,
      income, balance, cashFlow,
      searchStock, fetchFinancials, reset,
      loadingYahoo, loadingOverview, error
    }}>
      {children}
    </StockContext.Provider>
  );
};

export const useStock = () => {
  const context = useContext(StockContext);
  if (!context) throw new Error("useStock must be used within StockProvider");
  return context;
};
