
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
import './MarketTab.css'; // Import custom CSS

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
           <div className="sub-tabs center-tabs mb-4">
             <button className={subTab === 'commodities' ? 'active':''} onClick={() => setSubTab('commodities')}><Package size={16}/> Commodities</button>
             <button className={subTab === 'economic' ? 'active':''} onClick={() => setSubTab('economic')}><TrendingUp size={16}/> Economic</button>
             <button className={subTab === 'crypto' ? 'active':''} onClick={() => setSubTab('crypto')}><Bitcoin size={16}/> Crypto</button>
           </div>
           
           {error && <div className="error-msg">{error}</div>}

           <div className="tab-content">
               {/* Layout using CSS Grid instead of Tailwind */}
               {(subTab === 'commodities' || subTab === 'economic') && (
                   <div className="market-grid">
                       <div className="sidebar-list">
                           {(subTab === 'commodities' ? COMMODITIES : ECONOMIC_INDICATORS).map(c => (
                               <button 
                                 key={c.id} 
                                 className={(subTab === 'commodities' ? selectedCommodity : selectedEconomic) === c.id ? 'active' : ''}
                                 onClick={() => subTab === 'commodities' ? handleCommodityFetch(c.id) : handleEconomicFetch(c.id)}
                               >
                                   {c.name}
                               </button>
                           ))}
                       </div>
                       
                       <div className="main-panel">
                           {/* Data Display Card with Skeletons */}
                           {loading ? (
                                <div className="card text-center">
                                    <h2 className="mb-2 center-flex"><Skeleton width={200} /></h2>
                                    <div className="center-flex mb-4"><Skeleton width={150} height={32} /></div>
                                    <Skeleton height={150} />
                                    <div className="mt-4 center-flex"><Skeleton width={100} variant="text" /></div>
                                </div>
                            ) : (subTab === 'commodities' ? commodityData : economicData) ? (
                               <div className="card text-center">
                                   <h2 className="mb-2">
                                       {(subTab === 'commodities' ? commodityData : economicData)?.name}
                                   </h2>
                                   <span className="price-large text-secondary">
                                       {formatNum((subTab === 'commodities' ? commodityData : economicData)?.data[0]?.value || 0)} 
                                       <span className="unit">{(subTab === 'commodities' ? commodityData : economicData)?.unit}</span>
                                   </span>
                                   
                                   {renderMiniChart((subTab === 'commodities' ? commodityData : economicData)?.data || [], '#4CC9F0')}

                                   <div className="mt-4 text-small text-muted">
                                       Latest: {(subTab === 'commodities' ? commodityData : economicData)?.data[0]?.date}
                                   </div>
                               </div>
                           ) : (
                               <div className="empty-state">
                                   Select an item to visualize trends
                               </div>
                           )}
                       </div>
                   </div>
               )}

               {subTab === 'crypto' && (
                   <div className="card center-card max-width-md">
                       <h3>Crypto Exchange Rate</h3>
                       <div className="input-group-crypto">
                           <input value={cryptoFrom} onChange={e => setCryptoFrom(e.target.value.toUpperCase())} placeholder="BTC" className="text-center"/>
                           <span className="text-muted">to</span>
                           <input value={cryptoTo} onChange={e => setCryptoTo(e.target.value.toUpperCase())} placeholder="USD" className="text-center"/>
                       </div>
                       <button className="btn-primary w-full center-flex" onClick={handleCryptoFetch} disabled={loading}>
                           <RefreshCw size={16} className={loading?'spin':''}/> Get Rate
                       </button>
                       
                       {cryptoRate?.['Realtime Currency Exchange Rate'] && (
                           <div className="rate-display text-center">
                               <div className="text-small text-muted mb-2">Current Rate</div>
                               <h2 className="price-large text-success">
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
