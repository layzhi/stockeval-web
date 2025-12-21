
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

interface StockState {
  symbol: string;
  setSymbol: (s: string) => void;
  // Core Data
  quote: QuoteResponse | null;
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
  loading: boolean;
  error: string | null;
}

const StockContext = createContext<StockState | undefined>(undefined);

export const StockProvider = ({ children }: { children: ReactNode }) => {
  const [symbol, setSymbol] = useState('');
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [overview, setOverview] = useState<CompanyOverview | null>(null);
  
  const [income, setIncome] = useState<any>(null);
  const [balance, setBalance] = useState<any>(null);
  const [cashFlow, setCashFlow] = useState<any>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setQuote(null);
    setOverview(null);
    setIncome(null);
    setBalance(null);
    setCashFlow(null);
    setError(null);
  };

  const searchStock = async (sym: string) => {
    if (!sym) return;
    setLoading(true);
    reset(); // Clear old data
    setSymbol(sym); // Update symbol state immediately
    
    try {
      const [q, o] = await Promise.all([
        fetchStockQuote(sym),
        fetchCompanyOverview(sym)
      ]);
      
      // Validation
      const resp = q as any;
      if (!q || (!q['Global Quote'] && !resp['Note'])) {
        throw new Error(`Symbol '${sym}' not found`);
      }
      if (resp['Note']) {
         throw new Error("API Rate Limit Reached. Please wait 1 minute.");
      }
      
      setQuote(q);
      setOverview(o);
    } catch (err: any) {
      setError(err.message || "Failed to fetch stock data");
    } finally {
      setLoading(false);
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
      quote, overview,
      income, balance, cashFlow,
      searchStock, fetchFinancials, reset,
      loading, error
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
