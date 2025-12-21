import { useState, useEffect } from 'react';
import './AlphaVantageDashboard.css';
import {
  fetchStockQuote,
  fetchCompanyOverview,
  fetchCommodity,
  fetchEconomicIndicator,
  fetchTechnicalIndicator,
  fetchCryptoExchangeRate,
  type QuoteResponse,
  type CompanyOverview,
  type CommodityData,
  type EconomicData,
} from '../../api/alphavantage';

type TabType = 'stocks' | 'fundamentals' | 'commodities' | 'economic' | 'technical' | 'crypto';

const COMMODITIES = [
  { id: 'wti', name: 'Crude Oil (WTI)', icon: '🛢️' },
  { id: 'brent', name: 'Crude Oil (Brent)', icon: '🛢️' },
  { id: 'natural_gas', name: 'Natural Gas', icon: '🔥' },
  { id: 'copper', name: 'Copper', icon: '🔶' },
  { id: 'aluminum', name: 'Aluminum', icon: '⬜' },
  { id: 'wheat', name: 'Wheat', icon: '🌾' },
  { id: 'corn', name: 'Corn', icon: '🌽' },
  { id: 'coffee', name: 'Coffee', icon: '☕' },
  { id: 'sugar', name: 'Sugar', icon: '🍬' },
  { id: 'cotton', name: 'Cotton', icon: '🧶' },
];

const ECONOMIC_INDICATORS = [
  { id: 'gdp', name: 'Real GDP', icon: '📊' },
  { id: 'unemployment', name: 'Unemployment Rate', icon: '👥' },
  { id: 'inflation', name: 'Inflation', icon: '📈' },
  { id: 'cpi', name: 'Consumer Price Index', icon: '🛒' },
  { id: 'federal_funds_rate', name: 'Federal Funds Rate', icon: '🏦' },
  { id: 'treasury_yield', name: 'Treasury Yield (10Y)', icon: '💵' },
  { id: 'retail_sales', name: 'Retail Sales', icon: '🛍️' },
  { id: 'nonfarm_payroll', name: 'Nonfarm Payroll', icon: '💼' },
];

const TECHNICAL_INDICATORS = [
  { id: 'sma', name: 'Simple Moving Average' },
  { id: 'ema', name: 'Exponential Moving Average' },
  { id: 'rsi', name: 'Relative Strength Index' },
  { id: 'macd', name: 'MACD' },
  { id: 'bbands', name: 'Bollinger Bands' },
  { id: 'adx', name: 'Average Directional Index' },
  { id: 'stoch', name: 'Stochastic Oscillator' },
  { id: 'obv', name: 'On Balance Volume' },
];

function formatNumber(value: string | number): string {
  if (!value) return 'N/A';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return String(value);
  if (Math.abs(num) >= 1e12) return (num / 1e12).toFixed(2) + 'T';
  if (Math.abs(num) >= 1e9) return (num / 1e9).toFixed(2) + 'B';
  if (Math.abs(num) >= 1e6) return (num / 1e6).toFixed(2) + 'M';
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function AlphaVantageDashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('stocks');
  const [symbol, setSymbol] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data states
  const [quoteData, setQuoteData] = useState<QuoteResponse | null>(null);
  const [overviewData, setOverviewData] = useState<CompanyOverview | null>(null);
  const [commodityData, setCommodityData] = useState<CommodityData | null>(null);
  const [economicData, setEconomicData] = useState<EconomicData | null>(null);
  const [technicalData, setTechnicalData] = useState<any>(null);
  const [cryptoRate, setCryptoRate] = useState<any>(null);

  // Selection states
  const [selectedCommodity, setSelectedCommodity] = useState('wti');
  const [selectedEconomic, setSelectedEconomic] = useState('gdp');
  const [selectedTechnical, setSelectedTechnical] = useState('sma');
  const [cryptoFrom, setCryptoFrom] = useState('BTC');
  const [cryptoTo, setCryptoTo] = useState('USD');

  const handleStockSearch = async () => {
    if (!symbol.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [quote, overview] = await Promise.all([
        fetchStockQuote(symbol.toUpperCase()),
        fetchCompanyOverview(symbol.toUpperCase()),
      ]);
      setQuoteData(quote);
      setOverviewData(overview);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch stock data';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCommodityFetch = async (commodityId: string) => {
    setSelectedCommodity(commodityId);
    setLoading(true);
    setError(null);
    
    try {
      const data = await fetchCommodity(commodityId, 'monthly');
      setCommodityData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch commodity data');
    } finally {
      setLoading(false);
    }
  };

  const handleEconomicFetch = async (indicatorId: string) => {
    setSelectedEconomic(indicatorId);
    setLoading(true);
    setError(null);
    
    try {
      const params = indicatorId === 'treasury_yield' 
        ? { interval: 'monthly', maturity: '10year' }
        : { interval: indicatorId === 'gdp' ? 'annual' : undefined };
      
      const data = await fetchEconomicIndicator(
        indicatorId,
        params.interval,
        params.maturity
      );
      setEconomicData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch economic data');
    } finally {
      setLoading(false);
    }
  };

  const handleTechnicalFetch = async () => {
    if (!symbol.trim()) {
      setError('Please enter a symbol first');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const data = await fetchTechnicalIndicator(
        selectedTechnical,
        symbol.toUpperCase(),
        'daily',
        '14',
        'close'
      );
      setTechnicalData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch technical indicator');
    } finally {
      setLoading(false);
    }
  };

  const handleCryptoFetch = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await fetchCryptoExchangeRate(cryptoFrom, cryptoTo);
      setCryptoRate(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch crypto rate');
    } finally {
      setLoading(false);
    }
  };

  // Auto-fetch on tab change
  useEffect(() => {
    if (activeTab === 'commodities') {
      handleCommodityFetch(selectedCommodity);
    } else if (activeTab === 'economic') {
      handleEconomicFetch(selectedEconomic);
    } else if (activeTab === 'crypto') {
      handleCryptoFetch();
    }
  }, [activeTab]);

  const renderQuoteCard = () => {
    if (!quoteData?.['Global Quote']) return null;
    const quote = quoteData['Global Quote'];
    const change = parseFloat(quote['09. change'] || '0');
    const changePercent = quote['10. change percent'] || '0%';

    return (
      <div className="card">
        <div className="card-header">
          <span className="card-title">Stock Quote</span>
          <span className="card-subtitle">{quote['01. symbol']}</span>
        </div>
        <div className="quote-card">
          <div className="quote-item">
            <div className="quote-label">Price</div>
            <div className="quote-value">${formatNumber(quote['05. price'])}</div>
          </div>
          <div className="quote-item">
            <div className="quote-label">Change</div>
            <div className={`quote-value ${change >= 0 ? 'positive' : 'negative'}`}>
              {change >= 0 ? '+' : ''}{formatNumber(change)} ({changePercent})
            </div>
          </div>
          <div className="quote-item">
            <div className="quote-label">Open</div>
            <div className="quote-value">${formatNumber(quote['02. open'])}</div>
          </div>
          <div className="quote-item">
            <div className="quote-label">High</div>
            <div className="quote-value">${formatNumber(quote['03. high'])}</div>
          </div>
          <div className="quote-item">
            <div className="quote-label">Low</div>
            <div className="quote-value">${formatNumber(quote['04. low'])}</div>
          </div>
          <div className="quote-item">
            <div className="quote-label">Volume</div>
            <div className="quote-value">{formatNumber(quote['06. volume'])}</div>
          </div>
        </div>
      </div>
    );
  };

  const renderOverviewCard = () => {
    if (!overviewData?.Symbol) return null;

    return (
      <div className="card company-overview">
        <div className="company-symbol">{overviewData.Symbol}</div>
        <div className="company-name">{overviewData.Name}</div>
        <div className="company-tags">
          <span className="company-tag">{overviewData.Exchange}</span>
          <span className="company-tag">{overviewData.Sector}</span>
          <span className="company-tag">{overviewData.Industry}</span>
          <span className="company-tag">{overviewData.Country}</span>
        </div>
        <p className="company-description">{overviewData.Description}</p>
        <div className="data-grid">
          <div className="data-item">
            <div className="data-label">Market Cap</div>
            <div className="data-value">${formatNumber(overviewData.MarketCapitalization)}</div>
          </div>
          <div className="data-item">
            <div className="data-label">P/E Ratio</div>
            <div className="data-value">{formatNumber(overviewData.PERatio)}</div>
          </div>
          <div className="data-item">
            <div className="data-label">EPS</div>
            <div className="data-value">${formatNumber(overviewData.EPS)}</div>
          </div>
          <div className="data-item">
            <div className="data-label">Beta</div>
            <div className="data-value">{formatNumber(overviewData.Beta)}</div>
          </div>
          <div className="data-item">
            <div className="data-label">Dividend Yield</div>
            <div className="data-value">{formatNumber(parseFloat(overviewData.DividendYield || '0') * 100)}%</div>
          </div>
          <div className="data-item">
            <div className="data-label">52W High</div>
            <div className="data-value">${formatNumber(overviewData['52WeekHigh'])}</div>
          </div>
          <div className="data-item">
            <div className="data-label">52W Low</div>
            <div className="data-value">${formatNumber(overviewData['52WeekLow'])}</div>
          </div>
          <div className="data-item">
            <div className="data-label">50D MA</div>
            <div className="data-value">${formatNumber(overviewData['50DayMovingAverage'])}</div>
          </div>
        </div>
      </div>
    );
  };

  const renderCommoditiesTab = () => (
    <>
      <div className="commodities-grid">
        {COMMODITIES.map((commodity) => (
          <button
            key={commodity.id}
            className={`commodity-btn ${selectedCommodity === commodity.id ? 'active' : ''}`}
            onClick={() => handleCommodityFetch(commodity.id)}
          >
            <div className="commodity-icon">{commodity.icon}</div>
            <div className="commodity-name">{commodity.name}</div>
          </button>
        ))}
      </div>
      {commodityData && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-header">
            <span className="card-title">{commodityData.name}</span>
            <span className="card-subtitle">{commodityData.unit} | {commodityData.interval}</span>
          </div>
          <table className="time-series-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {commodityData.data?.slice(0, 12).map((item, idx) => (
                <tr key={idx}>
                  <td>{item.date}</td>
                  <td>{formatNumber(item.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );

  const renderEconomicTab = () => (
    <>
      <div className="economic-grid">
        {ECONOMIC_INDICATORS.map((indicator) => (
          <button
            key={indicator.id}
            className={`economic-btn ${selectedEconomic === indicator.id ? 'active' : ''}`}
            onClick={() => handleEconomicFetch(indicator.id)}
          >
            <div className="economic-icon">{indicator.icon}</div>
            <div className="economic-name">{indicator.name}</div>
          </button>
        ))}
      </div>
      {economicData && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-header">
            <span className="card-title">{economicData.name}</span>
            <span className="card-subtitle">{economicData.unit} | {economicData.interval}</span>
          </div>
          <table className="time-series-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Value</th>
              </tr>
            </thead>
            <tbody>
              {economicData.data?.slice(0, 12).map((item, idx) => (
                <tr key={idx}>
                  <td>{item.date}</td>
                  <td>{formatNumber(item.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );

  const renderTechnicalTab = () => (
    <>
      <div className="indicator-select-group">
        <select
          className="indicator-select"
          value={selectedTechnical}
          onChange={(e) => setSelectedTechnical(e.target.value)}
        >
          {TECHNICAL_INDICATORS.map((ind) => (
            <option key={ind.id} value={ind.id}>
              {ind.name}
            </option>
          ))}
        </select>
        <button className="search-btn" onClick={handleTechnicalFetch} disabled={loading || !symbol}>
          Calculate
        </button>
      </div>
      {technicalData && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">{selectedTechnical.toUpperCase()}</span>
            <span className="card-subtitle">{symbol.toUpperCase()}</span>
          </div>
          <pre style={{ color: '#fff', background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '8px', overflow: 'auto', maxHeight: '400px' }}>
            {JSON.stringify(technicalData, null, 2)}
          </pre>
        </div>
      )}
    </>
  );

  const renderCryptoTab = () => (
    <>
      <div className="search-container" style={{ marginBottom: '2rem' }}>
        <input
          type="text"
          className="search-input"
          placeholder="From (e.g., BTC)"
          value={cryptoFrom}
          onChange={(e) => setCryptoFrom(e.target.value.toUpperCase())}
        />
        <input
          type="text"
          className="search-input"
          placeholder="To (e.g., USD)"
          value={cryptoTo}
          onChange={(e) => setCryptoTo(e.target.value.toUpperCase())}
        />
        <button className="search-btn" onClick={handleCryptoFetch} disabled={loading}>
          Get Rate
        </button>
      </div>
      {cryptoRate?.['Realtime Currency Exchange Rate'] && (
        <div className="card crypto-rate-card">
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span className="crypto-symbol">💰</span>
            <div>
              <div className="card-title">{cryptoRate['Realtime Currency Exchange Rate']['2. From_Currency Name']}</div>
              <div className="card-subtitle">to {cryptoRate['Realtime Currency Exchange Rate']['4. To_Currency Name']}</div>
            </div>
          </div>
          <div className="rate-display">
            {formatNumber(cryptoRate['Realtime Currency Exchange Rate']['5. Exchange Rate'])} {cryptoTo}
          </div>
          <div className="data-grid">
            <div className="data-item">
              <div className="data-label">Bid Price</div>
              <div className="data-value">{formatNumber(cryptoRate['Realtime Currency Exchange Rate']['8. Bid Price'])}</div>
            </div>
            <div className="data-item">
              <div className="data-label">Ask Price</div>
              <div className="data-value">{formatNumber(cryptoRate['Realtime Currency Exchange Rate']['9. Ask Price'])}</div>
            </div>
            <div className="data-item">
              <div className="data-label">Last Updated</div>
              <div className="data-value">{cryptoRate['Realtime Currency Exchange Rate']['6. Last Refreshed']}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <div className="alphavantage-dashboard">
      <header className="dashboard-header">
        <h1>Alpha Vantage Explorer</h1>
        <p>Real-time financial data at your fingertips</p>
      </header>

      <nav className="nav-tabs">
        {(['stocks', 'fundamentals', 'commodities', 'economic', 'technical', 'crypto'] as TabType[]).map((tab) => (
          <button
            key={tab}
            className={`nav-tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      {(activeTab === 'stocks' || activeTab === 'fundamentals' || activeTab === 'technical') && (
        <div className="search-section">
          <div className="search-container">
            <input
              type="text"
              className="search-input"
              placeholder="Enter stock symbol (e.g., AAPL, MSFT)"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              onKeyPress={(e) => e.key === 'Enter' && handleStockSearch()}
            />
            <button className="search-btn" onClick={handleStockSearch} disabled={loading}>
              {loading ? 'Loading...' : 'Search'}
            </button>
          </div>
        </div>
      )}

      {error && <div className="error-container">{error}</div>}

      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <span>Loading data...</span>
        </div>
      )}

      {!loading && (
        <main>
          {activeTab === 'stocks' && (
            <>
              {renderQuoteCard()}
              {!quoteData && (
                <div className="empty-state">
                  <div className="empty-state-icon">📈</div>
                  <p>Enter a stock symbol to view real-time quote data</p>
                </div>
              )}
            </>
          )}

          {activeTab === 'fundamentals' && (
            <>
              {renderOverviewCard()}
              {!overviewData && (
                <div className="empty-state">
                  <div className="empty-state-icon">🏢</div>
                  <p>Enter a stock symbol to view company fundamentals</p>
                </div>
              )}
            </>
          )}

          {activeTab === 'commodities' && renderCommoditiesTab()}
          {activeTab === 'economic' && renderEconomicTab()}
          {activeTab === 'technical' && renderTechnicalTab()}
          {activeTab === 'crypto' && renderCryptoTab()}
        </main>
      )}
    </div>
  );
}

export default AlphaVantageDashboard;
