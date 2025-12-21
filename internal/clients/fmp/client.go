package fmp

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"
)

const baseURL = "https://financialmodelingprep.com/api/v3"

// Client is the FMP API client.
type Client struct {
	apiKey     string
	httpClient *http.Client
}

// NewClient creates a new FMP Client.
func NewClient(apiKey string) *Client {
	return &Client{
		apiKey: apiKey,
		httpClient: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

// ExecuteRequest performs the HTTP request and decodes the response.
func (c *Client) ExecuteRequest(urlStr string, target interface{}) error {
	separator := "?"
	if strings.Contains(urlStr, "?") {
		separator = "&"
	}
	fullURL := fmt.Sprintf("%s%sapikey=%s", urlStr, separator, c.apiKey)
	
	req, err := http.NewRequest("GET", fullURL, nil)
	if err != nil {
		return err
	}

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("FMP API returned status: %s", resp.Status)
	}

	if err := json.NewDecoder(resp.Body).Decode(target); err != nil {
		return err
	}

	return nil
}
