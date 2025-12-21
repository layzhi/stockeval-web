package alphavantage

import "context"

// GetSMA fetches Simple Moving Average data.
// Interval: 1min, 5min, 15min, 30min, 60min, daily, weekly, monthly
// TimePeriod: Number of data points used to calculate each moving average value
// SeriesType: close, open, high, low
func (c *Client) GetSMA(ctx context.Context, symbol, interval, timePeriod, seriesType string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "SMA", symbol, interval, timePeriod, seriesType, nil)
}

// GetEMA fetches Exponential Moving Average data.
func (c *Client) GetEMA(ctx context.Context, symbol, interval, timePeriod, seriesType string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "EMA", symbol, interval, timePeriod, seriesType, nil)
}

// GetWMA fetches Weighted Moving Average data.
func (c *Client) GetWMA(ctx context.Context, symbol, interval, timePeriod, seriesType string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "WMA", symbol, interval, timePeriod, seriesType, nil)
}

// GetDEMA fetches Double Exponential Moving Average data.
func (c *Client) GetDEMA(ctx context.Context, symbol, interval, timePeriod, seriesType string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "DEMA", symbol, interval, timePeriod, seriesType, nil)
}

// GetTEMA fetches Triple Exponential Moving Average data.
func (c *Client) GetTEMA(ctx context.Context, symbol, interval, timePeriod, seriesType string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "TEMA", symbol, interval, timePeriod, seriesType, nil)
}

// GetRSI fetches Relative Strength Index data.
func (c *Client) GetRSI(ctx context.Context, symbol, interval, timePeriod, seriesType string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "RSI", symbol, interval, timePeriod, seriesType, nil)
}

// GetMACD fetches Moving Average Convergence/Divergence data.
func (c *Client) GetMACD(ctx context.Context, symbol, interval, seriesType string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "MACD", symbol, interval, "", seriesType, nil)
}

// GetStochastic fetches Stochastic Oscillator data.
func (c *Client) GetStochastic(ctx context.Context, symbol, interval string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "STOCH", symbol, interval, "", "", nil)
}

// GetADX fetches Average Directional Movement Index data.
func (c *Client) GetADX(ctx context.Context, symbol, interval, timePeriod string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "ADX", symbol, interval, timePeriod, "", nil)
}

// GetCCI fetches Commodity Channel Index data.
func (c *Client) GetCCI(ctx context.Context, symbol, interval, timePeriod string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "CCI", symbol, interval, timePeriod, "", nil)
}

// GetAROON fetches Aroon indicator data.
func (c *Client) GetAROON(ctx context.Context, symbol, interval, timePeriod string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "AROON", symbol, interval, timePeriod, "", nil)
}

// GetBBANDS fetches Bollinger Bands data.
// NBDevUp and NBDevDn default to 2 if not specified.
func (c *Client) GetBBANDS(ctx context.Context, symbol, interval, timePeriod, seriesType string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "BBANDS", symbol, interval, timePeriod, seriesType, nil)
}

// GetAD fetches Chaikin A/D Line data.
func (c *Client) GetAD(ctx context.Context, symbol, interval string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "AD", symbol, interval, "", "", nil)
}

// GetOBV fetches On Balance Volume data.
func (c *Client) GetOBV(ctx context.Context, symbol, interval string) (map[string]interface{}, error) {
	return c.getTechnicalIndicator(ctx, "OBV", symbol, interval, "", "", nil)
}

// getTechnicalIndicator is a helper function to fetch technical indicator data.
func (c *Client) getTechnicalIndicator(ctx context.Context, function, symbol, interval, timePeriod, seriesType string, extraParams map[string]string) (map[string]interface{}, error) {
	params := map[string]string{
		"function": function,
		"symbol":   symbol,
		"interval": interval,
	}
	if timePeriod != "" {
		params["time_period"] = timePeriod
	}
	if seriesType != "" {
		params["series_type"] = seriesType
	}
	for key, value := range extraParams {
		params[key] = value
	}

	return c.ExecuteRequestRaw(ctx, params)
}
