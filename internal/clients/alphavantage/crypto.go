package alphavantage

import (
	"context"
	"fmt"
)

// GetCryptoExchangeRate fetches the exchange rate between two currencies (crypto or fiat).
func (c *Client) GetCryptoExchangeRate(ctx context.Context, fromCurrency, toCurrency string) (*ExchangeRateResponse, error) {
	params := map[string]string{
		"function":      "CURRENCY_EXCHANGE_RATE",
		"from_currency": fromCurrency,
		"to_currency":   toCurrency,
	}

	var response ExchangeRateResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get exchange rate from %s to %s: %w", fromCurrency, toCurrency, err)
	}

	return &response, nil
}

// GetCryptoDaily fetches daily time series for a cryptocurrency.
// Market: The exchange market of the cryptocurrency (e.g., USD, EUR, CNY)
func (c *Client) GetCryptoDaily(ctx context.Context, symbol, market string) (map[string]interface{}, error) {
	params := map[string]string{
		"function": "DIGITAL_CURRENCY_DAILY",
		"symbol":   symbol,
		"market":   market,
	}

	return c.ExecuteRequestRaw(ctx, params)
}

// GetCryptoWeekly fetches weekly time series for a cryptocurrency.
func (c *Client) GetCryptoWeekly(ctx context.Context, symbol, market string) (map[string]interface{}, error) {
	params := map[string]string{
		"function": "DIGITAL_CURRENCY_WEEKLY",
		"symbol":   symbol,
		"market":   market,
	}

	return c.ExecuteRequestRaw(ctx, params)
}

// GetCryptoMonthly fetches monthly time series for a cryptocurrency.
func (c *Client) GetCryptoMonthly(ctx context.Context, symbol, market string) (map[string]interface{}, error) {
	params := map[string]string{
		"function": "DIGITAL_CURRENCY_MONTHLY",
		"symbol":   symbol,
		"market":   market,
	}

	return c.ExecuteRequestRaw(ctx, params)
}
