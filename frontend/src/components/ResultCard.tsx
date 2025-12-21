import { type DCFResult } from '../api/client';
import './ResultCard.css';

interface ResultCardProps {
  result: DCFResult;
}

const ResultCard = ({ result }: ResultCardProps) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="result-card">
      <div className="result-header">
        <h2>Analysis Results</h2>
        <div className="main-metric">
          <span className="metric-label">Net Present Value (NPV)</span>
          <span className={`metric-value ${result.npv >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(result.npv)}
          </span>
        </div>
      </div>

      <div className="secondary-metrics">
        <div className="metric-item">
          <span className="metric-label">Terminal Value</span>
          <span className="metric-value-small">{formatCurrency(result.terminalValue)}</span>
        </div>
        <div className="metric-item">
          <span className="metric-label">Total Enterprise Value</span>
          <span className="metric-value-small">{formatCurrency(result.totalValue)}</span>
        </div>
      </div>

      <div className="cash-flows-table-section">
        <h3>Discounted Cash Flows</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Year</th>
                <th>Discounted Value</th>
              </tr>
            </thead>
            <tbody>
              {result.discountedCashFlows.map((cf, index) => (
                <tr key={index}>
                  <td>Year {index + 1}</td>
                  <td>{formatCurrency(cf)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
