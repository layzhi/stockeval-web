package alphavantage

import (
	"context"
	"fmt"
)

// GetCompanyOverview fetches company overview and fundamental data.
func (c *Client) GetCompanyOverview(ctx context.Context, symbol string) (*CompanyOverview, error) {
	params := map[string]string{
		"function": "OVERVIEW",
		"symbol":   symbol,
	}

	var response CompanyOverview
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get overview for %s: %w", symbol, err)
	}

	return &response, nil
}

// GetIncomeStatement fetches income statement data.
func (c *Client) GetIncomeStatement(ctx context.Context, symbol string) (*IncomeStatementResponse, error) {
	params := map[string]string{
		"function": "INCOME_STATEMENT",
		"symbol":   symbol,
	}

	var response IncomeStatementResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get income statement for %s: %w", symbol, err)
	}

	return &response, nil
}

// GetBalanceSheet fetches balance sheet data.
func (c *Client) GetBalanceSheet(ctx context.Context, symbol string) (*BalanceSheetResponse, error) {
	params := map[string]string{
		"function": "BALANCE_SHEET",
		"symbol":   symbol,
	}

	var response BalanceSheetResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get balance sheet for %s: %w", symbol, err)
	}

	return &response, nil
}

// GetCashFlow fetches cash flow data.
func (c *Client) GetCashFlow(ctx context.Context, symbol string) (*CashFlowResponse, error) {
	params := map[string]string{
		"function": "CASH_FLOW",
		"symbol":   symbol,
	}

	var response CashFlowResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get cash flow for %s: %w", symbol, err)
	}

	return &response, nil
}

// GetEarnings fetches earnings data.
func (c *Client) GetEarnings(ctx context.Context, symbol string) (*EarningsResponse, error) {
	params := map[string]string{
		"function": "EARNINGS",
		"symbol":   symbol,
	}

	var response EarningsResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get earnings for %s: %w", symbol, err)
	}

	return &response, nil
}
