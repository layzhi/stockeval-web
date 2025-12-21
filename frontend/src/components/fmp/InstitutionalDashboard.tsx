import { useState, useEffect } from 'react';
import { getFMP13F, type FMP13F } from '../../api/fmp';
import { 
  searchSymbols, 
  fetchCompanyOverview, 
  fetchStockQuote,
  type SearchMatch, 
  type CompanyOverview 
} from '../../api/alphavantage';
import './InstitutionalDashboard.css';

const InstitutionalDashboard = () => {
  // Search State
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchMatch[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Selected Company State
  const [selectedProfile, setSelectedProfile] = useState<CompanyOverview | null>(null);
  const [currentPrice, setCurrentPrice] = useState<string | null>(null);
  const [holdings, setHoldings] = useState<FMP13F[]>([]);
  const [loadingProfile, setLoadingProfile] = useState(false);
  
  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        setSearchError(null);
        try {
          const results = await searchSymbols(query);
          setSearchResults(results.bestMatches || []);
          setShowDropdown(true);
        } catch (error: any) {
          console.error("Search failed", error);
          setSearchError(error.message || "Failed to search companies");
          setSearchResults([]);
        } finally {
          // loading done
        }
      } else {
        setSearchResults([]);
        setShowDropdown(false);
        setSearchError(null);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  // Helper: Get last quarter end date (YYYY-MM-DD)
  const getLastQuarterEndDate = () => {
    const d = new Date();
    const m = d.getMonth();
    const y = d.getFullYear();
    if (m < 3) return `${y-1}-12-31`;
    if (m < 6) return `${y}-03-31`;
    if (m < 9) return `${y}-06-30`;
    return `${y}-09-30`;
  };

  const handleSelectCompany = async (symbol: string) => {
    setShowDropdown(false);
    setQuery(symbol);
    setLoadingProfile(true);
    setSearchError(null);
    setSelectedProfile(null);
    setCurrentPrice(null);
    setHoldings([]); // Reset holdings
    
    try {
      // 1. Get Profile (Overview)
      const profile = await fetchCompanyOverview(symbol);
      setSelectedProfile(profile);

      // 1b. Get Quote (for Price)
      try {
        const quote = await fetchStockQuote(symbol);
        if (quote['Global Quote']) {
          setCurrentPrice(quote['Global Quote']['05. price']);
        }
      } catch (e) { console.warn("Failed to fetch quote", e); }

      // 2. Auto-fetch 13F Filings if CIK exists
      if (profile.CIK && profile.CIK !== "None") {
         const lastDate = getLastQuarterEndDate();
         handleManual13FSearch(profile.CIK, lastDate);
      }
    } catch (error: any) {
      console.error("Failed to load profile", error);
      setSearchError(error.message || "Failed to load company profile");
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleManual13FSearch = async (cik: string, date: string) => {
    try {
      const data = await getFMP13F(cik, date);
      setHoldings(data);
    } catch (error) {
       console.error("Failed to load 13F", error);
    }
  };

  return (
    <div className="institutional-dashboard">
      <div className="dashboard-header">
        <h1>Institutional Intelligence</h1>
        <p>13F Filings & Institutional Ownership</p>
        <div className="info-box bg-blue-900/20 text-blue-200 border-blue-500/30">
          <strong>Tip:</strong> Search for <em>Investment Managers</em> (e.g., "Berkshire Hathaway", "Bridgewater", "Vanguard Group") to analyze their 13F portfolios. <br/>
          <small className="text-muted">Note: Individual Funds (e.g., VADGX) do not file 13Fs directly; their parent Management Company does.</small>
        </div>
      </div>

      {/* Search Section */}
      <div className="inst-search-container">
        <input 
          type="text" 
          className="inst-search-input"
          placeholder="Search by Manager (e.g. Vanguard)..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setShowDropdown(true)}
        />
        
        {searchError && (
          <div style={{color: '#e94560', marginTop: '0.5rem', fontSize: '0.9rem'}}>
            {searchError}
          </div>
        )}
        
        {showDropdown && searchResults.length > 0 && (
          <div className="search-dropdown">
            {searchResults.map((result) => (
  // Search Result Items (AV keys)
  // ...
  // Inside map:
              <div 
                key={`${result['1. symbol']}`} 
                className="search-result-item"
                onClick={() => handleSelectCompany(result['1. symbol'])}
              >
                <div className="item-main">
                  <span className="item-symbol">{result['1. symbol']}</span>
                  <span className="item-name">{result['2. name']}</span>
                </div>
                <span className="item-exchange">{result['4. region']}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {loadingProfile && <div className="loading-container"><div className="spinner"></div></div>}

      {/* Profile Card */}
      {selectedProfile && (
        <div className="profile-section">
          <div className="profile-card">
            <div className="profile-header">
              {/* Removed Logo as AV doesn't provide it easily */}
              <div className="profile-info" style={{marginLeft: 0}}>
                <h2>{selectedProfile.Name}</h2>
                <div className="ticker">{selectedProfile.Symbol} | {selectedProfile.Exchange}</div>
              </div>
            </div>
            
            <div className="metrics-grid">
              <div className="metric-item">
                <div className="metric-label">Sector</div>
                <div className="metric-value">{selectedProfile.Sector}</div>
              </div>
              <div className="metric-item">
                <div className="metric-label">Price</div>
                <div className="metric-value">{currentPrice ? `$${parseFloat(currentPrice).toFixed(2)}` : 'N/A'}</div>
              </div>
              <div className="metric-item">
                <div className="metric-label">Market Cap</div>
                <div className="metric-value">{selectedProfile.MarketCapitalization !== "None" ? `$${(parseFloat(selectedProfile.MarketCapitalization) / 1e9).toFixed(2)}B` : 'N/A'}</div>
              </div>
              <div className="metric-item">
                 <div className="metric-label">CIK</div>
                 <div className="metric-value">{selectedProfile.CIK}</div>
              </div>
            </div>
            
            <p className="profile-description">{selectedProfile.Description}</p>
          </div>
          
          {/* Holdings Section */}
          <div className="holdings-container">
             <div className="holdings-header">
               <h3>13F Filings (FMP Data)</h3>
             </div>
             
             {selectedProfile.CIK && selectedProfile.CIK !== "None" ? (
                <div className="empty-state">
                  <p>Holdings for CIK: {selectedProfile.CIK}</p>
                  <p className="text-xs text-muted">Showing data for quarter ending: {getLastQuarterEndDate()}</p>
                  <div style={{display: 'flex', gap: '10px', marginTop: '10px'}}>
                     {/* Manual date override if needed */}
                  </div>
                </div>
             ) : (
                <div className="empty-state">
                    <p style={{color: 'orange'}}>No CIK information available.</p>
                    <p className="text-sm">This entity (likely a Fund or ETF) does not file 13F forms directly.</p>
                    <p className="text-sm">Please search for the <strong>Management Company</strong> instead (e.g. "{selectedProfile.Name.split(' ')[0]}").</p>
                </div>
             )}

             {holdings.length > 0 && (
                <div style={{marginTop: '20px', overflowX: 'auto'}}>
                   <table className="data-table">
                     <thead><tr><th>Asset</th><th>Value</th><th>% Port</th><th>Shares</th><th>Title</th></tr></thead>
                     <tbody>
                        {holdings.slice(0, 50).map((h: any, i) => (
                          <tr key={i}>
                            <td>{h.name || h.cusip}</td>
                            <td>${(h.value / 1e6).toFixed(2)}M</td>
                            <td>{h.percentPortfolio.toFixed(2)}%</td>
                            <td>{(h.shares / 1e6).toFixed(2)}M</td>
                            <td>{h.titleOfClass}</td>
                          </tr>
                        ))}
                     </tbody>
                   </table>
                </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InstitutionalDashboard;
