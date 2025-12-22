
import { useState, useEffect } from 'react';
import { 
  fetchCommodity, 
  fetchEconomicIndicator, 
  fetchCryptoExchangeRate,
  type CommodityData,
  type EconomicData 
} from '../../api/alphavantage';
import { Package, TrendingUp, Bitcoin, RefreshCw } from 'lucide-react';
import { AreaChart, Area, Tooltip, ResponsiveContainer } from 'recharts';
import Skeleton from '../ui/Skeleton';

function formatNum(value: string | number): string {
  if (!value) return 'N/A';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return String(value);
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

const COMMODITIES = [
  { id: 'wti', name: 'Crude Oil (WTI)' },
  { id: 'brent', name: 'Crude Oil (Brent)' },
  { id: 'natural_gas', name: 'Natural Gas' },
  { id: 'copper', name: 'Copper' },
  { id: 'wheat', name: 'Wheat' },
  { id: 'corn', name: 'Corn' },
  { id: 'gold', name: 'Gold' },
  { id: 'silver', name: 'Silver' },
];

const ECONOMIC_INDICATORS = [
  { id: 'gdp', name: 'Real GDP' },
  { id: 'unemployment', name: 'Unemployment' },
  { id: 'inflation', name: 'Inflation' },
  { id: 'cpi', name: 'CPI' },
  { id: 'federal_funds_rate', name: 'Fed Funds Rate' },
  { id: 'treasury_yield', name: 'Treasury Yield (10Y)' },
];

const MarketTab = () => {
    const [subTab, setSubTab] = useState<'commodities' | 'economic' | 'crypto'>('commodities');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // Data States
    const [commodityData, setCommodityData] = useState<CommodityData | null>(null);
    const [selectedCommodity, setSelectedCommodity] = useState('wti');
    
    const [economicData, setEconomicData] = useState<EconomicData | null>(null);
    const [selectedEconomic, setSelectedEconomic] = useState('gdp');
    
    const [cryptoRate, setCryptoRate] = useState<any>(null);
    const [cryptoFrom, setCryptoFrom] = useState('BTC');
    const [cryptoTo, setCryptoTo] = useState('USD');

    // Initial Fetch
    useEffect(() => {
        handleCommodityFetch('wti');
    }, []);

    const handleCommodityFetch = async (id: string) => {
        setSelectedCommodity(id);
        setLoading(true); setError(null);
        try {
            const data = await fetchCommodity(id, 'monthly');
            setCommodityData(data);
        } catch (e: any) { setError(e.message); } finally { setLoading(false); }
    };

    const handleEconomicFetch = async (id: string) => {
        setSelectedEconomic(id);
        setLoading(true); setError(null);
        try {
             const params = id === 'treasury_yield' ? { interval: 'monthly', maturity: '10year' } : { interval: id === 'gdp' ? 'annual' : undefined };
             const data = await fetchEconomicIndicator(id, params.interval, params.maturity);
             setEconomicData(data);
        } catch (e: any) { setError(e.message); } finally { setLoading(false); }
    };

    const handleCryptoFetch = async () => {
        setLoading(true); setError(null);
        try {
            const data = await fetchCryptoExchangeRate(cryptoFrom, cryptoTo);
            setCryptoRate(data);
        } catch (e: any) { setError(e.message); } finally { setLoading(false); }
    };

    // Reusable Mini Chart Renderer
    const renderMiniChart = (data: any[], color: string) => (
        <div style={{ height: 150, width: '100%', marginTop: '1rem' }}>
            <ResponsiveContainer>
                <AreaChart data={data.slice(0, 20).reverse()}>
                    <defs>
                        <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={color} stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <Tooltip contentStyle={{backgroundColor: '#1a1a2e', border:'none'}}/>
                    <Area type="monotone" dataKey="value" stroke={color} fill={`url(#grad-${color})`} strokeWidth={2} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );

    return (
        <div className="dashboard-tab">
           <div className="sub-tabs justify-center mb-6">
             <button className={subTab === 'commodities' ? 'active':''} onClick={() => setSubTab('commodities')}><Package size={16}/> Commodities</button>
             <button className={subTab === 'economic' ? 'active':''} onClick={() => setSubTab('economic')}><TrendingUp size={16}/> Economic</button>
             <button className={subTab === 'crypto' ? 'active':''} onClick={() => setSubTab('crypto')}><Bitcoin size={16}/> Crypto</button>
           </div>
           
           {/* Global Loading Bar Removed, using local skeletons */}
           {error && <div className="error-msg text-center mb-4">{error}</div>}

           <div className="tab-content max-w-4xl mx-auto">
               {/* Grid Layout for Selection & Display */}
               {(subTab === 'commodities' || subTab === 'economic') && (
                   <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                       <div className="sidebar-list card p-2 h-fit">
                           {(subTab === 'commodities' ? COMMODITIES : ECONOMIC_INDICATORS).map(c => (
                               <button 
                                 key={c.id} 
                                 className={`w-full text-left p-2 rounded mb-1 transition-colors ${
                                    (subTab === 'commodities' ? selectedCommodity : selectedEconomic) === c.id 
                                    ? 'bg-primary text-white' 
                                    : 'hover:bg-white/10 text-muted'
                                 }`} 
                                 onClick={() => subTab === 'commodities' ? handleCommodityFetch(c.id) : handleEconomicFetch(c.id)}
                               >
                                   {c.name}
                               </button>
                           ))}
                       </div>
                       
                       <div className="main-panel md:col-span-3">
                           {/* Data Display Card with Skeletons */}
                           {loading ? (
                                <div className="card text-center">
                                    <h2 className="text-2xl mb-2 flex justify-center"><Skeleton width={200} /></h2>
                                    <div className="flex justify-center mb-4"><Skeleton width={150} height={32} /></div>
                                    <Skeleton height={150} />
                                    <div className="mt-4 flex justify-center"><Skeleton width={100} variant="text" /></div>
                                </div>
                            ) : (subTab === 'commodities' ? commodityData : economicData) ? (
                               <div className="card text-center">
                                   <h2 className="text-2xl mb-2">
                                       {(subTab === 'commodities' ? commodityData : economicData)?.name}
                                   </h2>
                                   <span className="text-xl font-mono text-secondary">
                                       {formatNum((subTab === 'commodities' ? commodityData : economicData)?.data[0]?.value || 0)} 
                                       <span className="text-sm text-muted ml-2">{(subTab === 'commodities' ? commodityData : economicData)?.unit}</span>
                                   </span>
                                   
                                   {renderMiniChart((subTab === 'commodities' ? commodityData : economicData)?.data || [], '#4CC9F0')}

                                   <div className="mt-4 text-xs text-muted">
                                       Latest: {(subTab === 'commodities' ? commodityData : economicData)?.data[0]?.date}
                                   </div>
                               </div>
                           ) : (
                               <div className="empty-state h-full flex items-center justify-center border-2 border-dashed border-white/10 rounded-lg">
                                   Select an item to visualize trends
                               </div>
                           )}
                       </div>
                   </div>
               )}

               {subTab === 'crypto' && (
                   <div className="card center-card max-w-md mx-auto">
                       <h3>Crypto Exchange Rate</h3>
                       <div className="input-group mb-6">
                           <input value={cryptoFrom} onChange={e => setCryptoFrom(e.target.value.toUpperCase())} placeholder="BTC" className="text-center"/>
                           <span className="text-muted p-2">to</span>
                           <input value={cryptoTo} onChange={e => setCryptoTo(e.target.value.toUpperCase())} placeholder="USD" className="text-center"/>
                       </div>
                       <button className="btn-primary w-full" onClick={handleCryptoFetch} disabled={loading}>
                           <RefreshCw size={16} className={loading?'animate-spin':''}/> Get Rate
                       </button>
                       
                       {cryptoRate?.['Realtime Currency Exchange Rate'] && (
                           <div className="rate-display mt-8 text-center p-6 bg-black/20 rounded-xl border border-white/5">
                               <div className="text-sm text-muted mb-2">Current Rate</div>
                               <h2 className="text-4xl font-bold text-success">
                                   {formatNum(cryptoRate['Realtime Currency Exchange Rate']['5. Exchange Rate'])}
                               </h2>
                               <span className="text-muted">{cryptoTo}</span>
                           </div>
                       )}
                   </div>
               )}
           </div>
        </div>
    );
};

export default MarketTab;
