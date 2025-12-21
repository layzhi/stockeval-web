package fmp

import (
	"context"
	"fmt"
	"net/url"
)

// GetCompanyProfile fetches the company profile for a given symbol.
func (s *CompanyService) GetCompanyProfile(ctx context.Context, symbol string) (*CompanyProfile, error) {
	endpoint := fmt.Sprintf("%s/profile/%s", baseURL, symbol)
	var profiles []CompanyProfile
	
	if err := s.client.ExecuteRequestCached(ctx, endpoint, &profiles); err != nil {
		return nil, err
	}

	if len(profiles) == 0 {
		return nil, fmt.Errorf("company profile not found for symbol: %s", symbol)
	}

	return &profiles[0], nil
}

// SearchCompany searches for companies by query string.
func (s *CompanyService) SearchCompany(ctx context.Context, query string) ([]Symbol, error) {
	// safely escape the query
	safeQuery := url.QueryEscape(query)
	endpoint := fmt.Sprintf("%s/search-symbol?query=%s&limit=10", stableURL, safeQuery)
	
	var results []Symbol
	if err := s.client.ExecuteRequest(ctx, endpoint, &results); err != nil {
		return nil, err
	}

	return results, nil
}
