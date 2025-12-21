package fmp

import (
	"fmt"
	"net/url"
)

// Get13F fetches the 13F filings for a given CIK and date.
func (c *Client) Get13F(cik string, date string) ([]F13F, error) {
	// Endpoint: /api/v3/form-thirteen/{cik}?date={date}
	endpoint := fmt.Sprintf("%s/form-thirteen/%s?date=%s", baseURL, cik, date)
	
	var filings []F13F
	if err := c.ExecuteRequest(endpoint, &filings); err != nil {
		return nil, err
	}

	return filings, nil
}

// Search13FInstitutions searches for institutional managers (usually just standard search, filtering might be needed client side or by the user knowing the name).
// FMP doesn't seem to have a dedicated "Search CIK" endpoint distinct from general search in the free documentation easily found.
// We will use the generic search.
func (c *Client) SearchInstitution(query string) ([]SearchResult, error) {
	safeQuery := url.QueryEscape(query)
	endpoint := fmt.Sprintf("%s/search?query=%s&limit=10", baseURL, safeQuery)
	
	var results []SearchResult
	if err := c.ExecuteRequest(endpoint, &results); err != nil {
		return nil, err
	}
	return results, nil
}
