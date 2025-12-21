package alphavantage

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"sync"
	"time"

	"golang.org/x/time/rate"
)

const baseURL = "https://www.alphavantage.co/query"

// Client is the Alpha Vantage API client.
type Client struct {
	apiKey     string
	httpClient *http.Client
	limiter    *rate.Limiter

	// Simple in-memory cache
	cache      map[string]cacheEntry
	cacheMu    sync.RWMutex
	cacheTTL   time.Duration
}

type cacheEntry struct {
	data      interface{}
	expiresAt time.Time
}

// ClientOption is a function that configures the client.
type ClientOption func(*Client)

// WithRateLimit sets the rate limit for API calls.
func WithRateLimit(requestsPerMinute int) ClientOption {
	return func(c *Client) {
		// Convert requests per minute to rate.Limiter format
		// Allow one request every (60/rpm) seconds
		interval := time.Minute / time.Duration(requestsPerMinute)
		c.limiter = rate.NewLimiter(rate.Every(interval), 1)
	}
}

// WithCacheTTL sets the cache TTL.
func WithCacheTTL(ttl time.Duration) ClientOption {
	return func(c *Client) {
		c.cacheTTL = ttl
	}
}

// WithHTTPClient sets a custom HTTP client.
func WithHTTPClient(client *http.Client) ClientOption {
	return func(c *Client) {
		c.httpClient = client
	}
}

// NewClient creates a new Alpha Vantage Client.
func NewClient(apiKey string, opts ...ClientOption) (*Client, error) {
	if apiKey == "" {
		return nil, fmt.Errorf("alphavantage: API key is required")
	}

	client := &Client{
		apiKey: apiKey,
		httpClient: &http.Client{
			Timeout: 30 * time.Second,
		},
		// Default: 5 requests per minute (free tier)
		limiter:  rate.NewLimiter(rate.Every(12*time.Second), 1),
		cache:    make(map[string]cacheEntry),
		cacheTTL: 5 * time.Minute,
	}

	for _, opt := range opts {
		opt(client)
	}

	return client, nil
}

// ExecuteRequest performs the HTTP request with the given parameters and decodes the response.
func (c *Client) ExecuteRequest(ctx context.Context, params map[string]string, target interface{}) error {
	// Wait for rate limiter
	if err := c.limiter.Wait(ctx); err != nil {
		return fmt.Errorf("rate limit exceeded: %w", err)
	}

	// Build URL with query parameters
	u, err := url.Parse(baseURL)
	if err != nil {
		return fmt.Errorf("failed to parse base URL: %w", err)
	}

	q := u.Query()
	for key, value := range params {
		q.Set(key, value)
	}
	q.Set("apikey", c.apiKey)
	u.RawQuery = q.Encode()

	req, err := http.NewRequestWithContext(ctx, "GET", u.String(), nil)
	if err != nil {
		return fmt.Errorf("failed to create request: %w", err)
	}

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return fmt.Errorf("failed to execute request: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("Alpha Vantage API returned status: %s", resp.Status)
	}

	if err := json.NewDecoder(resp.Body).Decode(target); err != nil {
		return fmt.Errorf("failed to decode response: %w", err)
	}

	return nil
}

// ExecuteRequestRaw performs the HTTP request and returns the raw JSON response as a map.
// Useful for APIs with dynamic keys in the response.
func (c *Client) ExecuteRequestRaw(ctx context.Context, params map[string]string) (map[string]interface{}, error) {
	var result map[string]interface{}
	if err := c.ExecuteRequest(ctx, params, &result); err != nil {
		return nil, err
	}
	return result, nil
}

// ExecuteRequestCached performs a cached request.
func (c *Client) ExecuteRequestCached(ctx context.Context, cacheKey string, params map[string]string, target interface{}) error {
	// Check cache first
	c.cacheMu.RLock()
	if entry, ok := c.cache[cacheKey]; ok && time.Now().Before(entry.expiresAt) {
		c.cacheMu.RUnlock()
		// Copy cached data to target using JSON marshaling
		data, _ := json.Marshal(entry.data)
		return json.Unmarshal(data, target)
	}
	c.cacheMu.RUnlock()

	// Execute request
	if err := c.ExecuteRequest(ctx, params, target); err != nil {
		return err
	}

	// Store in cache
	c.cacheMu.Lock()
	c.cache[cacheKey] = cacheEntry{
		data:      target,
		expiresAt: time.Now().Add(c.cacheTTL),
	}
	c.cacheMu.Unlock()

	return nil
}

// ClearCache clears the in-memory cache.
func (c *Client) ClearCache() {
	c.cacheMu.Lock()
	c.cache = make(map[string]cacheEntry)
	c.cacheMu.Unlock()
}
