
import { useState } from 'react';
import './App.css';
import StocksTab from './components/stocks/StocksTab';
import MarketTab from './components/market/MarketTab';
import ValuationTab from './components/valuation/ValuationTab';
import HomeTab from './components/home/HomeTab';
import { Activity, Globe, DollarSign, LayoutDashboard, Settings } from 'lucide-react';

type MainTab = 'home' | 'stocks' | 'market' | 'valuation' | 'institutional';

import { StockProvider } from './context/StockContext';

function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('home');

  return (
    <StockProvider>
      <div className="app-container sidebar-layout">
        {/* Sidebar Navigation */}
        <aside className="sidebar glass-effect">
          <div className="sidebar-header">
            <div className="logo-icon"><Activity /></div>
            <span className="brand-name">StockEval</span>
          </div>

          <nav className="sidebar-nav">
          <button 
              className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} 
              onClick={() => setActiveTab('home')}
            >
              <LayoutDashboard size={20} />
              <span>Home</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'stocks' ? 'active' : ''}`} 
              onClick={() => setActiveTab('stocks')}
            >
              <Activity size={20} />
              <span>Stocks</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'market' ? 'active' : ''}`} 
              onClick={() => setActiveTab('market')}
            >
              <Globe size={20} />
              <span>Market</span>
            </button>
            <button 
              className={`nav-item ${activeTab === 'valuation' ? 'active' : ''}`} 
              onClick={() => setActiveTab('valuation')}
            >
              <DollarSign size={20} />
              <span>Valuation</span>
            </button>
          </nav>

          <div className="sidebar-footer">
            <button className="nav-item">
              <Settings size={20} />
              <span>Settings</span>
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="main-content">
          <header className={`top-bar ${activeTab === 'home' ? 'hidden' : ''}`}>
             <h2>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h2>
          </header>

          <div className="content-scrollable">
            {activeTab === 'home' && <HomeTab setActiveTab={setActiveTab} />}
            {activeTab === 'stocks' && <StocksTab />}
            {activeTab === 'market' && <MarketTab />}
            {activeTab === 'valuation' && <ValuationTab />}
          </div>
        </main>
      </div>
    </StockProvider>
  );
}

export default App;
