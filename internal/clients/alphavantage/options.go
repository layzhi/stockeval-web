package alphavantage

import (
	"context"
	"fmt"
)

// GetRealtimeOptions fetches real-time options data for a symbol.
func (c *Client) GetRealtimeOptions(ctx context.Context, symbol string, requireGreeks bool) (*OptionsResponse, error) {
	params := map[string]string{
		"function": "REALTIME_OPTIONS",
		"symbol":   symbol,
	}
	if requireGreeks {
		params["require_greeks"] = "true"
	}

	var response OptionsResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get options for %s: %w", symbol, err)
	}

	return &response, nil
}

// GetHistoricalOptions fetches historical options data for a specific date.
func (c *Client) GetHistoricalOptions(ctx context.Context, symbol, date string) (*OptionsResponse, error) {
	params := map[string]string{
		"function": "HISTORICAL_OPTIONS",
		"symbol":   symbol,
	}
	if date != "" {
		params["date"] = date
	}

	var response OptionsResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get historical options for %s at %s: %w", symbol, date, err)
	}

	return &response, nil
}
