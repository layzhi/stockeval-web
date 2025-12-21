package alphavantage

import (
	"context"
	"fmt"
)

// GetIntradayTimeSeries fetches intraday time series data.
// Interval: 1min, 5min, 15min, 30min, 60min
func (c *Client) GetIntradayTimeSeries(ctx context.Context, symbol, interval string, adjusted bool, outputSize string) (map[string]interface{}, error) {
	params := map[string]string{
		"function": "TIME_SERIES_INTRADAY",
		"symbol":   symbol,
		"interval": interval,
	}
	if adjusted {
		params["adjusted"] = "true"
	} else {
		params["adjusted"] = "false"
	}
	if outputSize != "" {
		params["outputsize"] = outputSize
	}

	return c.ExecuteRequestRaw(ctx, params)
}

// GetDailyTimeSeries fetches daily time series data.
func (c *Client) GetDailyTimeSeries(ctx context.Context, symbol string, adjusted bool, outputSize string) (map[string]interface{}, error) {
	function := "TIME_SERIES_DAILY"
	if adjusted {
		function = "TIME_SERIES_DAILY_ADJUSTED"
	}

	params := map[string]string{
		"function": function,
		"symbol":   symbol,
	}
	if outputSize != "" {
		params["outputsize"] = outputSize
	}

	return c.ExecuteRequestRaw(ctx, params)
}

// GetWeeklyTimeSeries fetches weekly time series data.
func (c *Client) GetWeeklyTimeSeries(ctx context.Context, symbol string, adjusted bool) (map[string]interface{}, error) {
	function := "TIME_SERIES_WEEKLY"
	if adjusted {
		function = "TIME_SERIES_WEEKLY_ADJUSTED"
	}

	params := map[string]string{
		"function": function,
		"symbol":   symbol,
	}

	return c.ExecuteRequestRaw(ctx, params)
}

// GetMonthlyTimeSeries fetches monthly time series data.
func (c *Client) GetMonthlyTimeSeries(ctx context.Context, symbol string, adjusted bool) (map[string]interface{}, error) {
	function := "TIME_SERIES_MONTHLY"
	if adjusted {
		function = "TIME_SERIES_MONTHLY_ADJUSTED"
	}

	params := map[string]string{
		"function": function,
		"symbol":   symbol,
	}

	return c.ExecuteRequestRaw(ctx, params)
}

// GetQuote fetches the current quote for a symbol.
func (c *Client) GetQuote(ctx context.Context, symbol string) (*QuoteResponse, error) {
	params := map[string]string{
		"function": "GLOBAL_QUOTE",
		"symbol":   symbol,
	}

	var response QuoteResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get quote for %s: %w", symbol, err)
	}

	return &response, nil
}

// SearchSymbol searches for symbols matching the keywords.
func (c *Client) SearchSymbol(ctx context.Context, keywords string) (*SearchResponse, error) {
	params := map[string]string{
		"function": "SYMBOL_SEARCH",
		"keywords": keywords,
	}

	var response SearchResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to search for %s: %w", keywords, err)
	}

	return &response, nil
}
