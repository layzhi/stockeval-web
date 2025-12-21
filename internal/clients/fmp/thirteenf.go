package fmp

import (
	"context"
	"fmt"
	"net/url"
)

// Get13F fetches the 13F filings for a given CIK and date.
func (s *InstitutionalService) Get13F(ctx context.Context, cik string, date string) ([]F13F, error) {
	// Endpoint: /api/v3/form-thirteen/{cik}?date={date}
	endpoint := fmt.Sprintf("%s/form-thirteen/%s?date=%s", baseURL, cik, date)
	
	var filings []F13F
	if err := s.client.ExecuteRequest(ctx, endpoint, &filings); err != nil {
		return nil, err
	}

	return filings, nil
}

// Search13FInstitutions searches for institutional managers (usually just standard search, filtering might be needed client side or by the user knowing the name).
// FMP doesn't seem to have a dedicated "Search CIK" endpoint distinct from general search in the free documentation easily found.
// We will use the generic search.
func (s *InstitutionalService) SearchInstitution(ctx context.Context, query string) ([]Symbol, error) {
	safeQuery := url.QueryEscape(query)
	// Using stableURL/search-name or search-symbol for now as generic search is legacy
	endpoint := fmt.Sprintf("%s/search-name?query=%s&limit=10", stableURL, safeQuery)
	
	var results []Symbol
	if err := s.client.ExecuteRequest(ctx, endpoint, &results); err != nil {
		return nil, err
	}
	return results, nil
}
