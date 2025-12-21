export interface DCFInput {
  initialInvestment: number;
  cashFlows: number[];
  discountRate: number;
  growthRate: number;
  terminalGrowthRate: number;
  years: number;
}

export interface DCFResult {
  npv: number;
  discountedCashFlows: number[];
  terminalValue: number;
  totalValue: number;
}

// Use VITE_API_BASE_URL if defined, otherwise fallback to localhost
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const calculateDCF = async (input: DCFInput): Promise<DCFResult> => {
  const response = await fetch(`${API_BASE_URL}/api/logic/dcf`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
};

export const fetchStockData = async (symbol: string): Promise<any> => {
    const response = await fetch(`${API_BASE_URL}/api/logic/stock/${symbol}`);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
}
