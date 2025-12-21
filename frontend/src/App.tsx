import { useState } from 'react';
import './App.css';
import { calculateDCF, type DCFResult, type DCFInput } from './api/client';
import DCFForm from './components/DCFForm';
import ResultCard from './components/ResultCard';
import { AlphaVantageDashboard } from './components/alphavantage';

type ViewType = 'dcf' | 'alphavantage';

interface NavigationProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
}

function Navigation({ activeView, onViewChange }: NavigationProps) {
  return (
    <nav className="main-nav">
      <button
        className={`main-nav-btn ${activeView === 'dcf' ? 'active' : ''}`}
        onClick={() => onViewChange('dcf')}
      >
        DCF Calculator
      </button>
      <button
        className={`main-nav-btn ${activeView === 'alphavantage' ? 'active' : ''}`}
        onClick={() => onViewChange('alphavantage')}
      >
        Alpha Vantage
      </button>
    </nav>
  );
}

function DCFView() {
  const [dcfResult, setDcfResult] = useState<DCFResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleCalculate = async (input: DCFInput) => {
    setLoading(true);
    setError(null);
    try {
      const data = await calculateDCF(input);
      setDcfResult(data);
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : 'An error occurred';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>StockEval</h1>
        <p>Advanced Discounted Cash Flow Analysis</p>
      </header>

      <main className="app-main">
        <div className="input-section">
          <DCFForm onSubmit={handleCalculate} isLoading={loading} />
        </div>

        <div className="result-section">
          {error && <div className="error-message">Error: {error}</div>}
          
          {dcfResult ? (
            <ResultCard result={dcfResult} />
          ) : (
            !loading && !error && (
              <div className="empty-state">
                <p>Enter financial inputs to calculate valuation</p>
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
}

function App() {
  const [activeView, setActiveView] = useState<ViewType>('dcf');

  return (
    <div className="app-wrapper">
      <Navigation activeView={activeView} onViewChange={setActiveView} />
      {activeView === 'dcf' && <DCFView />}
      {activeView === 'alphavantage' && <AlphaVantageDashboard />}
    </div>
  );
}

export default App;
