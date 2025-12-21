import { useState, useEffect } from 'react';
import './App.css';

interface DCFResult {
  npv: number;
  discountedCashFlows: number[];
  terminalValue: number;
  totalValue: number;
}

function App() {
  const [dcfResult, setDcfResult] = useState<DCFResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDcf = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/logic/dcf', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            initialInvestment: 100000,
            cashFlows: [20000, 25000, 30000, 35000, 40000],
            discountRate: 0.10,
            growthRate: 0.03,
            terminalGrowthRate: 0.02,
            years: 5,
          }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: DCFResult = await response.json();
        setDcfResult(data);
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDcf();
  }, []);

  return (
    <div className="App">
      <h1>Discounted Cash Flow (DCF) Analysis</h1>
      {loading && <p>Loading DCF analysis...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      {dcfResult && (
        <div>
          <h2>DCF Result:</h2>
          <p>Net Present Value (NPV): {dcfResult.npv.toFixed(2)}</p>
          <p>Total Value: {dcfResult.totalValue.toFixed(2)}</p>
          <h3>Discounted Cash Flows:</h3>
          <ul>
            {dcfResult.discountedCashFlows.map((cf, index) => (
              <li key={index}>Year {index + 1}: {cf.toFixed(2)}</li>
            ))}
          </ul>
          <p>Terminal Value: {dcfResult.terminalValue.toFixed(2)}</p>
        </div>
      )}
      {!loading && !dcfResult && !error && (
        <p>No DCF data available.</p>
      )}
    </div>
  );
}

export default App;
