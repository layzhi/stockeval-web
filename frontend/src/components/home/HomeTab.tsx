import React from 'react';
import { Activity, Globe, DollarSign, Building2, TrendingUp, Search } from 'lucide-react';
import '../../App.css';

interface HomeTabProps {
  setActiveTab: (tab: any) => void;
}

const HomeTab: React.FC<HomeTabProps> = ({ setActiveTab }) => {
  return (
    <div className="home-dashboard">
      <div className="hero-section">
        <h1>Welcome to StockEval</h1>
        <p className="subtitle">Professional-grade financial analysis at your fingertips.</p>
      </div>

      <div className="quick-actions-grid">
        <div className="action-card" onClick={() => setActiveTab('stocks')}>
          <div className="icon-wrapper bg-primary"><Activity size={24} /></div>
          <h3>Analyze Stocks</h3>
          <p>Deep dive into technicals, fundamentals, and filings.</p>
        </div>

        <div className="action-card" onClick={() => setActiveTab('market')}>
          <div className="icon-wrapper bg-secondary"><Globe size={24} /></div>
          <h3>Market Overview</h3>
          <p>Track global indices, sector performance, and news.</p>
        </div>

        <div className="action-card" onClick={() => setActiveTab('valuation')}>
          <div className="icon-wrapper bg-accent"><DollarSign size={24} /></div>
          <h3>Valuation Models</h3>
          <p>Run DCF models and estimate intrinsic value.</p>
        </div>

        <div className="action-card" onClick={() => setActiveTab('institutional')}>
          <div className="icon-wrapper bg-success"><Building2 size={24} /></div>
          <h3>Institutional</h3>
          <p>Follow the "Smart Money" via 13F filings.</p>
        </div>
      </div>

      <div className="market-snapshot-section mt-8">
        <h2>Market Snapshot</h2>
        <div className="snapshot-grid">
           {/* Placeholder for Market Indices - Could fetch real data later */}
           <div className="snapshot-card">
              <span className="symbol">S&P 500</span>
              <span className="price">4,783.45</span>
              <span className="change positive">+1.2% <TrendingUp size={14}/></span>
           </div>
           <div className="snapshot-card">
              <span className="symbol">NASDAQ</span>
              <span className="price">15,003.22</span>
              <span className="change positive">+1.5% <TrendingUp size={14}/></span>
           </div>
           <div className="snapshot-card">
              <span className="symbol">DOW</span>
              <span className="price">37,305.16</span>
              <span className="change negative">-0.1%</span>
           </div>
           <div className="snapshot-card" onClick={() => setActiveTab('stocks')}>
              <span className="symbol text-muted">Search...</span>
              <Search size={20} className="text-muted" />
           </div>
        </div>
      </div>
    </div>
  );
};

export default HomeTab;
