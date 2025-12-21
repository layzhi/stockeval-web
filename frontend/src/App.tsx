
import { useState } from 'react';
import './App.css';
import StocksTab from './components/stocks/StocksTab';
import MarketTab from './components/market/MarketTab';
import ValuationTab from './components/valuation/ValuationTab';
import InstitutionalDashboard from './components/fmp/InstitutionalDashboard';
import { Activity, Globe, DollarSign, Building2 } from 'lucide-react';

type MainTab = 'stocks' | 'market' | 'valuation' | 'institutional';

import { StockProvider } from './context/StockContext';

function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('stocks');

  return (
    <StockProvider>
      <div className="app-container">
        <header className="dashboard-header">
          <h1>StockEval</h1>
          <p>Financial Analysis Platform</p>
        </header>

        <nav className="main-nav">
          <button 
            className={`nav-btn ${activeTab === 'stocks' ? 'active' : ''}`} 
            onClick={() => setActiveTab('stocks')}
          >
            <Activity size={18} /> Stocks
          </button>
          <button 
            className={`nav-btn ${activeTab === 'market' ? 'active' : ''}`} 
            onClick={() => setActiveTab('market')}
          >
            <Globe size={18} /> Market
          </button>
          <button 
            className={`nav-btn ${activeTab === 'valuation' ? 'active' : ''}`} 
            onClick={() => setActiveTab('valuation')}
          >
            <DollarSign size={18} /> Valuation
          </button>
          <button 
            className={`nav-btn ${activeTab === 'institutional' ? 'active' : ''}`} 
            onClick={() => setActiveTab('institutional')}
          >
            <Building2 size={18} /> Institutional
          </button>
        </nav>

        <main className="tab-container">
          {activeTab === 'stocks' && <StocksTab />}
          {activeTab === 'market' && <MarketTab />}
          {activeTab === 'valuation' && <ValuationTab />}
          {activeTab === 'institutional' && <InstitutionalDashboard />}
        </main>
      </div>
    </StockProvider>
  );
}

export default App;
