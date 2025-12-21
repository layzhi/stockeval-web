package alphavantage

import (
	"context"
	"fmt"
)

// GetRealGDP fetches Real GDP data.
// Interval: annual, quarterly
func (c *Client) GetRealGDP(ctx context.Context, interval string) (*EconomicResponse, error) {
	return c.getEconomicIndicator(ctx, "REAL_GDP", interval)
}

// GetRealGDPPerCapita fetches Real GDP per capita data.
func (c *Client) GetRealGDPPerCapita(ctx context.Context) (*EconomicResponse, error) {
	return c.getEconomicIndicator(ctx, "REAL_GDP_PER_CAPITA", "")
}

// GetTreasuryYield fetches treasury yield data.
// Interval: daily, weekly, monthly
// Maturity: 3month, 2year, 5year, 7year, 10year, 30year
func (c *Client) GetTreasuryYield(ctx context.Context, interval, maturity string) (*EconomicResponse, error) {
	params := map[string]string{
		"function": "TREASURY_YIELD",
	}
	if interval != "" {
		params["interval"] = interval
	}
	if maturity != "" {
		params["maturity"] = maturity
	}

	var response EconomicResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get treasury yield data: %w", err)
	}

	return &response, nil
}

// GetFederalFundsRate fetches federal funds rate data.
// Interval: daily, weekly, monthly
func (c *Client) GetFederalFundsRate(ctx context.Context, interval string) (*EconomicResponse, error) {
	return c.getEconomicIndicator(ctx, "FEDERAL_FUNDS_RATE", interval)
}

// GetCPI fetches Consumer Price Index data.
// Interval: monthly, semiannual
func (c *Client) GetCPI(ctx context.Context, interval string) (*EconomicResponse, error) {
	return c.getEconomicIndicator(ctx, "CPI", interval)
}

// GetInflation fetches inflation data.
func (c *Client) GetInflation(ctx context.Context) (*EconomicResponse, error) {
	return c.getEconomicIndicator(ctx, "INFLATION", "")
}

// GetRetailSales fetches retail sales data.
func (c *Client) GetRetailSales(ctx context.Context) (*EconomicResponse, error) {
	return c.getEconomicIndicator(ctx, "RETAIL_SALES", "")
}

// GetDurables fetches durable goods orders data.
func (c *Client) GetDurables(ctx context.Context) (*EconomicResponse, error) {
	return c.getEconomicIndicator(ctx, "DURABLES", "")
}

// GetUnemployment fetches unemployment rate data.
func (c *Client) GetUnemployment(ctx context.Context) (*EconomicResponse, error) {
	return c.getEconomicIndicator(ctx, "UNEMPLOYMENT", "")
}

// GetNonfarmPayroll fetches nonfarm payroll data.
func (c *Client) GetNonfarmPayroll(ctx context.Context) (*EconomicResponse, error) {
	return c.getEconomicIndicator(ctx, "NONFARM_PAYROLL", "")
}

// getEconomicIndicator is a helper function to fetch economic indicator data.
func (c *Client) getEconomicIndicator(ctx context.Context, function, interval string) (*EconomicResponse, error) {
	params := map[string]string{
		"function": function,
	}
	if interval != "" {
		params["interval"] = interval
	}

	var response EconomicResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get %s data: %w", function, err)
	}

	return &response, nil
}
