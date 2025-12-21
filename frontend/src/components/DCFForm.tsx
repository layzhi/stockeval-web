import { useState, useEffect } from 'react';
import { type DCFInput } from '../api/client';
import './DCFForm.css';

interface DCFFormProps {
  onSubmit: (data: DCFInput) => void;
  isLoading: boolean;
  initialData?: Partial<DCFInput>;
}

const DCFForm = ({ onSubmit, isLoading, initialData }: DCFFormProps) => {
  const [initialInvestment, setInitialInvestment] = useState(100000);
  const [discountRate, setDiscountRate] = useState(0.10);
  const [growthRate, setGrowthRate] = useState(0.03);
  const [terminalGrowthRate, setTerminalGrowthRate] = useState(0.02);
  const [years, setYears] = useState(5);
  const [cashFlows, setCashFlows] = useState<number[]>([20000, 25000, 30000, 35000, 40000]);

  // Auto-fill when initialData changes
  useEffect(() => {
    if (initialData) {
      if (initialData.initialInvestment !== undefined) setInitialInvestment(initialData.initialInvestment);
      if (initialData.discountRate !== undefined) setDiscountRate(initialData.discountRate);
      if (initialData.growthRate !== undefined) setGrowthRate(initialData.growthRate);
      if (initialData.terminalGrowthRate !== undefined) setTerminalGrowthRate(initialData.terminalGrowthRate);
      if (initialData.years !== undefined) setYears(initialData.years);
      if (initialData.cashFlows && initialData.cashFlows.length > 0) setCashFlows(initialData.cashFlows);
    }
  }, [initialData]);

  // Adjust cash flows array when years change
  useEffect(() => {
    setCashFlows(prev => {
      if (prev.length === years) return prev;
      if (prev.length < years) {
        // Add new years with 0 or repeat last value (using 0 for clarity)
        return [...prev, ...new Array(years - prev.length).fill(0)];
      }
      // Truncate
      return prev.slice(0, years);
    });
  }, [years]);

  const handleCashFlowChange = (index: number, value: string) => {
    const newCashFlows = [...cashFlows];
    newCashFlows[index] = parseFloat(value) || 0;
    setCashFlows(newCashFlows);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      initialInvestment,
      discountRate,
      growthRate,
      terminalGrowthRate,
      years,
      cashFlows,
    });
  };

  return (
    <form className="dcf-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="initialInvestment">Initial Investment ($)</label>
        <input
          type="number"
          id="initialInvestment"
          value={initialInvestment}
          onChange={(e) => setInitialInvestment(parseFloat(e.target.value))}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="discountRate">Discount Rate (%)</label>
          <input
            type="number"
            id="discountRate"
            step="0.01"
            value={discountRate * 100}
            onChange={(e) => setDiscountRate(parseFloat(e.target.value) / 100)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="growthRate">Growth Rate (%)</label>
          <input
            type="number"
            id="growthRate"
            step="0.01"
            value={growthRate * 100}
            onChange={(e) => setGrowthRate(parseFloat(e.target.value) / 100)}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="terminalGrowthRate">Terminal Growth Rate (%)</label>
          <input
            type="number"
            id="terminalGrowthRate"
            step="0.01"
            value={terminalGrowthRate * 100}
            onChange={(e) => setTerminalGrowthRate(parseFloat(e.target.value) / 100)}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="years">Projection Years</label>
        <input
          type="number"
          id="years"
          min="1"
          max="20"
          value={years}
          onChange={(e) => setYears(parseInt(e.target.value) || 1)}
          required
        />
      </div>

      <div className="cash-flows-section">
        <h3>Projected Cash Flows</h3>
        <div className="cash-flows-grid">
          {cashFlows.map((cf, index) => (
            <div key={index} className="form-group-small">
              <label htmlFor={`cf-${index}`}>Year {index + 1}</label>
              <input
                type="number"
                id={`cf-${index}`}
                value={cf}
                onChange={(e) => handleCashFlowChange(index, e.target.value)}
              />
            </div>
          ))}
        </div>
      </div>

      <button type="submit" disabled={isLoading} className="submit-btn">
        {isLoading ? 'Calculating...' : 'Calculate DCF'}
      </button>
    </form>
  );
};

export default DCFForm;
