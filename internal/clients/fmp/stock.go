package fmp

import (
	"fmt"
	"net/url"
)

// GetCompanyProfile fetches the company profile for a given symbol.
func (c *Client) GetCompanyProfile(symbol string) (*CompanyProfile, error) {
	endpoint := fmt.Sprintf("%s/profile/%s", baseURL, symbol)
	var profiles []CompanyProfile
	
	if err := c.ExecuteRequest(endpoint, &profiles); err != nil {
		return nil, err
	}

	if len(profiles) == 0 {
		return nil, fmt.Errorf("company profile not found for symbol: %s", symbol)
	}

	return &profiles[0], nil
}

// SearchCompany searches for companies by query string.
func (c *Client) SearchCompany(query string) ([]SearchResult, error) {
	// safely escape the query
	safeQuery := url.QueryEscape(query)
	endpoint := fmt.Sprintf("%s/search?query=%s&limit=10", baseURL, safeQuery)
	
	var results []SearchResult
	if err := c.ExecuteRequest(endpoint, &results); err != nil {
		return nil, err
	}

	return results, nil
}
