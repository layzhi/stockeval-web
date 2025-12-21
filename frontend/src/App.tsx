import { useState } from 'react';
import './App.css';
import { calculateDCF, type DCFResult, type DCFInput } from './api/client';
import DCFForm from './components/DCFForm';
import ResultCard from './components/ResultCard';

function App() {
  const [dcfResult, setDcfResult] = useState<DCFResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleCalculate = async (input: DCFInput) => {
    setLoading(true);
    setError(null);
    try {
      const data = await calculateDCF(input);
      setDcfResult(data);
    } catch (e: any) {
      setError(e.message);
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

export default App;
