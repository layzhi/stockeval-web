
import { useState, useMemo } from 'react';
import { calculateDCF, type DCFResult, type DCFInput } from '../../api/client';
import DCFForm from '../DCFForm';
import ResultCard from '../ResultCard';
import { useStock } from '../../context/StockContext';
import { Info } from 'lucide-react';

const ValuationTab = () => {
    const { symbol, cashFlow, fetchFinancials } = useStock();
    const [dcfResult, setDcfResult] = useState<DCFResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Compute pre-fill data from global context
    const prefillData = useMemo<Partial<DCFInput> | undefined>(() => {
        if (!cashFlow?.annualReports) return undefined;
        // Take last 5 years of operating cash flow
        const reports = cashFlow.annualReports.slice(0, 5).reverse(); // Oldest to Newest
        const flows = reports.map((r: any) => parseFloat(r.operatingCashflow));
        
        return {
            initialInvestment: 0, // Placeholder
            cashFlows: flows,
            years: flows.length
        };
    }, [cashFlow]);

    const handleDCFCalculate = async (input: DCFInput) => {
        setLoading(true); setError(null);
        try {
            const data = await calculateDCF(input);
            setDcfResult(data);
        } catch (e: any) {
            setError(e.message || 'Error calculating DCF');
        } finally {
            setLoading(false);
        }
    };

    const loadFinancials = () => fetchFinancials('cash');

    return (
        <div className="dashboard-tab">
            <div className="card max-w-lg mx-auto">
                <div className="card-header flex-col items-start gap-2">
                    <div className="flex justify-between w-full">
                        <div>
                         <h3>DCF Calculator</h3>
                         <p className="text-muted">Intrinsic Value Analysis</p>
                        </div>
                        {symbol && !cashFlow && (
                            <button className="btn-secondary text-xs" onClick={loadFinancials}>
                                Load {symbol} Data
                            </button>
                        )}
                    </div>
                    {symbol && (
                        <div className="info-box w-full p-2 bg-blue-900/20 text-blue-200 text-xs flex gap-2">
                            <Info size={14} className="mt-0.5"/>
                            {cashFlow 
                             ? `Auto-filled using ${symbol} Operating Cash Flow.` 
                             : `Tip: Load data to auto-fill cash flows for ${symbol}.`}
                        </div>
                    )}
                </div>
                
                <DCFForm onSubmit={handleDCFCalculate} isLoading={loading} initialData={prefillData} />
                
                {error && <div className="error-msg mt-4">{error}</div>}
            </div>

            {dcfResult && (
                <div className="mt-6">
                    <ResultCard result={dcfResult} />
                </div>
            )}
        </div>
    );
};

export default ValuationTab;
