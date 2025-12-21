package alphavantage

import (
	"context"
	"fmt"
)

// GetWTI fetches West Texas Intermediate crude oil prices.
// Interval: daily, weekly, monthly
func (c *Client) GetWTI(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "WTI", interval)
}

// GetBrent fetches Brent crude oil prices.
func (c *Client) GetBrent(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "BRENT", interval)
}

// GetNaturalGas fetches natural gas prices.
func (c *Client) GetNaturalGas(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "NATURAL_GAS", interval)
}

// GetCopper fetches copper prices.
func (c *Client) GetCopper(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "COPPER", interval)
}

// GetAluminum fetches aluminum prices.
func (c *Client) GetAluminum(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "ALUMINUM", interval)
}

// GetWheat fetches wheat prices.
func (c *Client) GetWheat(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "WHEAT", interval)
}

// GetCorn fetches corn prices.
func (c *Client) GetCorn(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "CORN", interval)
}

// GetCotton fetches cotton prices.
func (c *Client) GetCotton(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "COTTON", interval)
}

// GetSugar fetches sugar prices.
func (c *Client) GetSugar(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "SUGAR", interval)
}

// GetCoffee fetches coffee prices.
func (c *Client) GetCoffee(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "COFFEE", interval)
}

// GetAllCommodities fetches all commodities index.
func (c *Client) GetAllCommodities(ctx context.Context, interval string) (*CommodityResponse, error) {
	return c.getCommodity(ctx, "ALL_COMMODITIES", interval)
}

// getCommodity is a helper function to fetch commodity data.
func (c *Client) getCommodity(ctx context.Context, function, interval string) (*CommodityResponse, error) {
	params := map[string]string{
		"function": function,
	}
	if interval != "" {
		params["interval"] = interval
	}

	var response CommodityResponse
	if err := c.ExecuteRequest(ctx, params, &response); err != nil {
		return nil, fmt.Errorf("failed to get %s data: %w", function, err)
	}

	return &response, nil
}
