
import { useState, useEffect } from 'react';
import { useStock } from '../../context/StockContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar, AreaChart, Area } from 'recharts';
import { fetchYahooHistory } from '../../api/yahoo';
import { 
  fetchEarnings,
  fetchRealtimeOptions
} from '../../api/alphavantage';
import { calculateSMA, calculateEMA, calculateRSI } from '../../utils/technicals';
import Skeleton from '../ui/Skeleton';
import { Search, Activity, BookOpen, TrendingUp, DollarSign, Layers, Calendar, Info } from 'lucide-react';

function formatNum(value: string | number): string {
  if (!value) return '-';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return String(value);
  if (Math.abs(num) >= 1e12) return (num / 1e12).toFixed(2) + 'T';
  if (Math.abs(num) >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (Math.abs(num) >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

type SubTab = 'quote' | 'history' | 'technical' | 'fundamentals' | 'financials' | 'earnings' | 'options';

const TECHNICAL_INDICATORS = [
  { id: 'sma', name: 'SMA (Simple Moving Average)', desc: 'Trends: The average price over a specific period. Helps identify trend direction.' },
  { id: 'ema', name: 'EMA (Exponential Moving Average)', desc: 'Trends: Similar to SMA but weighs recent prices more heavily. Reacts faster to price changes.' },
  { id: 'rsi', name: 'RSI (Relative Strength Index)', desc: 'Momentum: Measures speed/change of price movements. >70 is Overbought, <30 is Oversold.' },
  { id: 'macd', name: 'MACD', desc: 'Momentum: Trend-following momentum indicator showing the relationship between two moving averages.' },
  { id: 'bbands', name: 'Bollinger Bands', desc: 'Volatility: Plot distinct bands above/below price. Contraction indicates low volatility, expansion indicates high.' },
];

const StocksTab = () => {
  const { 
    symbol, 
    quote, yahooQuote, overview, 
    income, balance, cashFlow,
    searchStock, fetchFinancials, 
    loadingYahoo, loadingOverview, error 
  } = useStock();

  const [activeTab, setActiveTab] = useState<SubTab>('quote');
  const [searchTerm, setSearchTerm] = useState(symbol || '');
  
  // Local Data States (Heavy/Lazy)
  const [technicalData, setTechnicalData] = useState<any>(null);
  const [yahooData, setYahooData] = useState<any>(null);
  const [selectedTechnical, setSelectedTechnical] = useState('sma');
  const [loadingLocal, setLoadingLocal] = useState(false);

  // Financials Type Local State
  const [financialsType, setFinancialsType] = useState<'income' | 'balance' | 'cash'>('income');

  // Earnings
  const [earningsData, setEarningsData] = useState<any>(null);
  // Options
  const [optionsData, setOptionsData] = useState<any>(null);

  // Sync internal search term with global symbol if changed externally
  useEffect(() => { setSearchTerm(symbol); }, [symbol]);

  // Auto-fetch data when switching tabs (FIX: Moved from Render to Effect)
  useEffect(() => {
    if (!symbol || loadingLocal) return;

    if (activeTab === 'history' && !yahooData) {
      handleHistoryFetch();
    } else if (activeTab === 'earnings' && !earningsData) {
      handleEarningsFetch();
    } else if (activeTab === 'options' && !optionsData) {
      handleOptionsFetch();
    } else if (activeTab === 'technical' && !technicalData) {
      handleTechnicalFetch();
    } else if (activeTab === 'earnings' && !earningsData) {
      handleEarningsFetch();
    } else if (activeTab === 'options' && !optionsData) {
      handleOptionsFetch();
    }
  }, [activeTab, symbol]);

  const handleSearch = () => {
    searchStock(searchTerm.toUpperCase());
    // Reset local data
    setTechnicalData(null);
    setYahooData(null);
    setEarningsData(null);
    setOptionsData(null);
  };

  // --- Handlers ---
  const handleHistoryFetch = async () => {
    setLoadingLocal(true);
    try {
      const data = await fetchYahooHistory(symbol);
      setYahooData(data);
    } catch (e: any) { console.error(e); } finally { setLoadingLocal(false); }
  };

  const handleTechnicalFetch = async () => {
    if (!symbol) return;
    setLoadingLocal(true);
    setTechnicalData(null);
    try {
      // Ensure we have history data first
      let history = yahooData;
      if (!history) {
         history = await fetchYahooHistory(symbol);
         setYahooData(history);
      }

      if (!history?.candles) throw new Error("No history data for technicals");

      let dataPoints: {date: string, value: number}[] = [];
      const period = 20; // Default period

      if (selectedTechnical === 'sma') {
        dataPoints = calculateSMA(history.candles, period);
      } else if (selectedTechnical === 'ema') {
        dataPoints = calculateEMA(history.candles, period);
      } else if (selectedTechnical === 'rsi') {
        dataPoints = calculateRSI(history.candles, 14);
      }

      // Format for Recharts (reverse to show latest on right if Chart expects it, 
      // but usually Recharts wants chronological. My Chart config says reverse() so I'll match format)
      // The previous API returned { "2023-01-01": { SMA: "100" } } map.
      // My local util returns array. I need to adapt the RENDERER to handle array directly.
      setTechnicalData(dataPoints);

    } catch (e: any) { console.error(e); } finally { setLoadingLocal(false); }
  };

  const updateFinancials = (type: 'income' | 'balance' | 'cash') => {
    setFinancialsType(type);
    fetchFinancials(type);
  };

  const handleEarningsFetch = async () => {
    setLoadingLocal(true);
    try {
      const data = await fetchEarnings(symbol);
      setEarningsData(data);
    } catch (e: any) { console.error(e); } finally { setLoadingLocal(false); }
  };

  const handleOptionsFetch = async () => {
    setLoadingLocal(true);
    try {
      const data = await fetchRealtimeOptions(symbol);
      setOptionsData(data);
    } catch (e: any) { console.error(e); } finally { setLoadingLocal(false); }
  };

  // --- Renderers ---
  const renderQuote = () => {
    const hasYahoo = !!yahooQuote;
    const hasAV = quote?.['Global Quote'];

    // If we have NO data and we are loading MAIN data, show empty/loading
    if (!hasYahoo && !hasAV && loadingYahoo) return <div className="loading-bar"></div>;
    if (!hasYahoo && !hasAV && !loadingYahoo) return <div className="empty-state">Search for a symbol to begin</div>;
    
    // Default to Yahoo for speed
    const currentPrice = hasYahoo ? yahooQuote?.price : parseFloat(hasAV ? quote['Global Quote']['05. price'] : '0');
    const change = hasYahoo ? yahooQuote?.change : parseFloat(hasAV ? quote['Global Quote']['09. change'] : '0');
    const changePerc = hasYahoo ? yahooQuote?.change_percent + '%' : (hasAV ? quote['Global Quote']['10. change percent'] : '-');
    const volume = hasYahoo ? yahooQuote?.volume : (hasAV ? quote['Global Quote']['06. volume'] : '-');
    const open = hasYahoo ? yahooQuote?.open : (hasAV ? quote['Global Quote']['02. open'] : '-');
    const high = hasYahoo ? yahooQuote?.high : (hasAV ? quote['Global Quote']['03. high'] : '-');
    const low = hasYahoo ? yahooQuote?.low : (hasAV ? quote['Global Quote']['04. low'] : '-');
    const prevClose = hasYahoo ? yahooQuote?.prev_close : (hasAV ? quote['Global Quote']['08. previous close'] : '-');

    // Use Yahoo for extended metrics if available (PE, Market Cap)
    const mCap = hasYahoo ? yahooQuote?.market_cap : '-';
    const pe = hasYahoo ? yahooQuote?.pe : '-';
    
    // Color logic
    const isPositive = (change || 0) >= 0;

    return (
      <div className="card">
        <div className="card-header">
           <div>
             <h2>{symbol || yahooQuote?.symbol}</h2>
             <span className="text-muted">Stock Quote {hasYahoo ? '(Real-time Yahoo)' : '(delayed)'}</span>
           </div>
           <div className={`price-large ${isPositive ? 'text-success' : 'text-danger'}`}>
             ${formatNum(currentPrice || 0)}
           </div>
        </div>
        <div className="metrics-grid">
           <div className="metric-box">
             <label>Change</label>
             <span className={isPositive ? 'text-success' : 'text-danger'}>
               {isPositive ? '+' : ''}{formatNum(change || 0)} ({changePerc})
             </span>
           </div>
           <div className="metric-box"><label>Volume</label><span>{formatNum(volume || 0)}</span></div>
           <div className="metric-box"><label>Open</label><span>${formatNum(open || 0)}</span></div>
           <div className="metric-box"><label>High</label><span>${formatNum(high || 0)}</span></div>
           <div className="metric-box"><label>Low</label><span>${formatNum(low || 0)}</span></div>
           <div className="metric-box"><label>Prev Close</label><span>${formatNum(prevClose || 0)}</span></div>
           
           {/* Extended Metrics from Yahoo */}
           {hasYahoo && (
             <>
                <div className="metric-box"><label>Market Cap</label><span>{formatNum(mCap)}</span></div>
                <div className="metric-box"><label>PE Ratio</label><span>{formatNum(pe)}</span></div>
                <div className="metric-box"><label>52W High</label><span>{formatNum(yahooQuote?.fifty_two_high || 0)}</span></div>
                <div className="metric-box"><label>52W Low</label><span>{formatNum(yahooQuote?.fifty_two_low || 0)}</span></div>
             </>
           )}
        </div>
      </div>
    );
  };

  const renderFinancials = () => {
    const data = financialsType === 'income' ? income : financialsType === 'balance' ? balance : cashFlow;
    const isMissing = !data && !loadingOverview;

    if (loadingOverview && !data) {
      return (
        <div className="financials-section">
           <div className="controls mb-4 flex gap-2">
             {[1,2,3].map(i => <Skeleton key={i} width={100} height={36} />)}
           </div>
           <div className="card">
              <h3><Skeleton width={150} /></h3>
              <div className="flex flex-col gap-4 mt-4">
                 {[1,2,3,4,5].map(i => <Skeleton key={i} height={40} />)}
              </div>
           </div>
        </div>
      );
    }
    
    return (
    <div className="financials-section">
      <div className="controls mb-4 flex gap-2">
        <button className={`btn-secondary ${financialsType==='income'?'active':''}`} onClick={() => updateFinancials('income')}>Income</button>
        <button className={`btn-secondary ${financialsType==='balance'?'active':''}`} onClick={() => updateFinancials('balance')}>Balance Sheet</button>
        <button className={`btn-secondary ${financialsType==='cash'?'active':''}`} onClick={() => updateFinancials('cash')}>Cash Flow</button>
      </div>
      {data && (
        <div className="card overflow-x-auto">
          <h3>Annual Reports</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Fiscal Date</th>
                {financialsType === 'income' && <><th>Revenue</th><th>Net Income</th><th>EBITDA</th></>}
                {financialsType === 'balance' && <><th>Total Assets</th><th>Total Liab.</th><th>Equity</th></>}
                {financialsType === 'cash' && <><th>Operating CF</th><th>Investing CF</th><th>Financing CF</th></>}
              </tr>
            </thead>
            <tbody>
              {data.annualReports?.slice(0, 5).map((r: any, i: number) => (
                <tr key={i}>
                  <td>{r.fiscalDateEnding}</td>
                  {financialsType === 'income' && <><td>{formatNum(r.totalRevenue)}</td><td>{formatNum(r.netIncome)}</td><td>{formatNum(r.ebitda)}</td></>}
                  {financialsType === 'balance' && <><td>{formatNum(r.totalAssets)}</td><td>{formatNum(r.totalLiabilities)}</td><td>{formatNum(r.totalShareholderEquity)}</td></>}
                  {financialsType === 'cash' && <><td>{formatNum(r.operatingCashflow)}</td><td>{formatNum(r.capitalExpenditures)}</td><td>{formatNum(r.cashflowFromFinancing)}</td></>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {isMissing && <div className="empty-state">Select a statement type to load data</div>}
    </div>
  )};

  const renderEarnings = () => {
    return (
    <div className="earnings-section">
        {loadingLocal && !earningsData && <div className="loading-bar"></div>}
        {earningsData && (
             <div className="card full-width">
                <h3>Quarterly Earnings Surprise (EPS)</h3>
                <div style={{ height: 300, width: '100%' }}>
                  <ResponsiveContainer>
                    <BarChart data={earningsData.quarterlyEarnings?.slice(0, 8).reverse()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                      <XAxis dataKey="fiscalDateEnding" stroke="var(--text-muted)" fontSize={12} />
                      <YAxis stroke="var(--text-muted)" fontSize={12} />
                      <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }} />
                      <Legend />
                      <Bar dataKey="reportedEPS" fill="var(--primary)" name="Reported EPS" />
                      <Bar dataKey="estimatedEPS" fill="var(--secondary)" name="Estimated EPS" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
            </div>
        )}
    </div>
  )};

  const renderOptions = () => {
    return (
    <div className="options-section">
       {loadingLocal && !optionsData && <div className="loading-bar"></div>}
       {optionsData && optionsData.options && (
         <div className="card">
           <h3>Options Chain (Exp: {optionsData.options[0]?.expiration || 'N/A'})</h3>
           <div className="overflow-x-auto">
             <table className="data-table">
               <thead><tr><th>Strike</th><th>Type</th><th>Bid</th><th>Ask</th><th>Vol</th><th>Last</th></tr></thead>
               <tbody>
                  {optionsData.options.slice(0, 10).map((o: any, i: number) => (
                    <tr key={i}>
                      <td>{o.strike}</td>
                      <td>{o.type}</td>
                      <td>{o.bid}</td>
                      <td>{o.ask}</td>
                      <td>{o.volume}</td>
                      <td>{o.last}</td>
                    </tr>
                  ))}
               </tbody>
             </table>
           </div>
         </div>
       )}
    </div>
  )};

  return (
    <div className="dashboard-tab">
      <div className="search-bar-container">
        <div className="input-group">
          <input 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value.toUpperCase())}
            onKeyPress={e => e.key === 'Enter' && handleSearch()}
            placeholder="Enter Symbol (e.g. NVDA)..."
          />
          <button className="btn-primary" onClick={handleSearch} disabled={loadingYahoo || loadingOverview}>
            <Search size={18} /> Search
          </button>
        </div>
      </div>

      {error && <div className="error-msg">{error}</div>}

      <div className="sub-tabs overflow-x-auto">
        <button className={activeTab === 'quote' ? 'active' : ''} onClick={() => setActiveTab('quote')}><Activity size={16} /> Quote</button>
        <button className={activeTab === 'history' ? 'active' : ''} onClick={() => setActiveTab('history')}><TrendingUp size={16} /> History (Yahoo)</button>
        <button className={activeTab === 'technical' ? 'active' : ''} onClick={() => setActiveTab('technical')}><TrendingUp size={16} /> Technical</button>
        <button className={activeTab === 'fundamentals' ? 'active' : ''} onClick={() => setActiveTab('fundamentals')}><BookOpen size={16} /> Overview</button>
        <button className={activeTab === 'financials' ? 'active' : ''} onClick={() => setActiveTab('financials')}><DollarSign size={16} /> Financials</button>
        <button className={activeTab === 'earnings' ? 'active' : ''} onClick={() => setActiveTab('earnings')}><Calendar size={16} /> Earnings</button>
        <button className={activeTab === 'options' ? 'active' : ''} onClick={() => setActiveTab('options')}><Layers size={16} /> Options</button>
      </div>

      <div className="tab-content">
        {activeTab === 'quote' && renderQuote()}
        
        {activeTab === 'technical' && (
          <div className="technical-section">
            <div className="controls mb-4">
               <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <select className="p-2 border rounded bg-transparent text-white" value={selectedTechnical} onChange={e => setSelectedTechnical(e.target.value)}>
                        {TECHNICAL_INDICATORS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                    <button className="btn-secondary" onClick={handleTechnicalFetch}>Update</button>
                  </div>
                  <div className="info-box p-3 bg-blue-900/20 border border-blue-500/30 rounded flex items-start gap-2">
                      <Info size={16} className="text-blue-400 mt-1" />
                      <small className="text-blue-100">
                          {TECHNICAL_INDICATORS.find(t => t.id === selectedTechnical)?.desc}
                      </small>
                  </div>
               </div>
            </div>
            
            {loadingLocal && <div className="loading-bar"></div>}

            {technicalData && (
                <div className="card full-width">
                   <div style={{ height: 400, width: '100%' }}>
                      <ResponsiveContainer>
                        <LineChart data={technicalData}>
                           <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                           <XAxis dataKey="date" />
                           <YAxis domain={['auto', 'auto']} />
                           <Tooltip contentStyle={{backgroundColor: '#1a1a2e'}} />
                           <Line type="monotone" dataKey="value" stroke="var(--primary)" dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                   </div>
                </div>
            )}
             {!technicalData && !loadingLocal && <div className="empty-state">Select indicator and click Update</div>}
          </div>
        )}
        
        {activeTab === 'history' && (
           <div className="history-section">
             {loadingLocal && !yahooData && <div className="loading-bar"></div>}
             {yahooData && (
                <div className="card full-width">
                   <h3>Yahoo Finance Price History (1mo)</h3>
                   <div style={{ height: 400, width: '100%' }}>
                      <ResponsiveContainer>
                        <AreaChart data={yahooData.candles}>
                           <defs>
                             <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                               <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                             </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                           <XAxis dataKey="date" />
                           <YAxis domain={['auto', 'auto']} />
                           <Tooltip contentStyle={{backgroundColor: '#1a1a2e'}} />
                           <Area type="monotone" dataKey="close" stroke="#8884d8" fillOpacity={1} fill="url(#colorClose)" />
                        </AreaChart>
                      </ResponsiveContainer>
                   </div>
                </div>
            )}
           </div>
        )}

        {activeTab === 'fundamentals' && (
          <div className="card">
            {loadingOverview && !overview && <div className="loading-spinner">Loading Company Profile...</div>}
            {overview && (
                <>
                <h2>{overview.Name}</h2>
                <p className="text-muted">{overview.Description}</p>
                <div className="metrics-grid mt-4">
                  <div className="metric-box"><label>Sector</label><span>{overview.Sector}</span></div>
                  <div className="metric-box"><label>Industry</label><span>{overview.Industry}</span></div>
                  <div className="metric-box"><label>PE Ratio</label><span>{overview.PERatio}</span></div>
                  <div className="metric-box"><label>Market Cap</label><span>${formatNum(overview.MarketCapitalization)}</span></div>
                </div>
                </>
            )}
          </div>
        )}

        {activeTab === 'financials' && renderFinancials()}
        {activeTab === 'earnings' && renderEarnings()}
        {activeTab === 'options' && renderOptions()}
      </div>
    </div>
  );
};

export default StocksTab;
