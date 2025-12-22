export interface Candle {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export const calculateSMA = (data: Candle[], period: number): { date: string; value: number }[] => {
  if (!data || data.length < period) return [];
  const results = [];
  for (let i = period - 1; i < data.length; i++) {
    const slice = data.slice(i - period + 1, i + 1);
    const sum = slice.reduce((acc, curr) => acc + curr.close, 0);
    results.push({ date: data[i].date, value: sum / period });
  }
  return results;
};

export const calculateEMA = (data: Candle[], period: number): { date: string; value: number }[] => {
  if (!data || data.length < period) return [];
  const k = 2 / (period + 1);
  const results = [];
  
  // Initial SMA
  let initialSum = 0;
  for (let i = 0; i < period; i++) initialSum += data[i].close;
  let prevEMA = initialSum / period;
  results.push({ date: data[period - 1].date, value: prevEMA });

  for (let i = period; i < data.length; i++) {
    const close = data[i].close;
    const ema = (close - prevEMA) * k + prevEMA;
    results.push({ date: data[i].date, value: ema });
    prevEMA = ema;
  }
  return results;
};

export const calculateRSI = (data: Candle[], period: number = 14): { date: string; value: number }[] => {
  if (!data || data.length < period + 1) return [];
  
  let gains = 0;
  let losses = 0;

  // First RSI
  for (let i = 1; i <= period; i++) {
    const diff = data[i].close - data[i - 1].close;
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;
  const results = [];

  for (let i = period + 1; i < data.length; i++) {
    const diff = data[i].close - data[i - 1].close;
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    const rs = avgGain / avgLoss;
    const rsi = 100 - (100 / (1 + rs));
    results.push({ date: data[i].date, value: rsi });
  }

  return results;
};
