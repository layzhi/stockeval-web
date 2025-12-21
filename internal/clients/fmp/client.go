package fmp

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"sync"
	"time"

	"golang.org/x/time/rate"
)

const (
	baseURL   = "https://financialmodelingprep.com/api/v3"
	stableURL = "https://financialmodelingprep.com/stable"
)

// Client is the FMP API client.
type Client struct {
	apiKey     string
	httpClient *http.Client
	limiter    *rate.Limiter

	// Cache
	cache    map[string]cacheEntry
	cacheMu  sync.RWMutex
	cacheTTL time.Duration

	// Services
	Company       *CompanyService
	Institutional *InstitutionalService
}

type cacheEntry struct {
	data      interface{}
	expiresAt time.Time
}

type CompanyService struct {
	client *Client
}

type InstitutionalService struct {
	client *Client
}

// ClientOption is a function that configures the client.
type ClientOption func(*Client)

// WithRateLimit sets the rate limit for API calls (requests per second/minute).
func WithRateLimit(requestsPerMinute int) ClientOption {
	return func(c *Client) {
		if requestsPerMinute <= 0 {
			return
		}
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

// NewClient creates a new FMP Client.
func NewClient(apiKey string, opts ...ClientOption) *Client {
	c := &Client{
		apiKey: apiKey,
		httpClient: &http.Client{
			Timeout: 10 * time.Second,
		},
		// Default: 10 requests per second (~600/min) is generous but safe for free tier bursts
		// FMP Free is 250 requests/day, so purely rate limiting by second doesn't enforce day limits.
		// Use a conservative default if not specified.
		limiter: rate.NewLimiter(rate.Every(200*time.Millisecond), 1), // 5 reqs/sec
		cache:    make(map[string]cacheEntry),
		cacheTTL: 5 * time.Minute,
	}
	
	c.Company = &CompanyService{client: c}
	c.Institutional = &InstitutionalService{client: c}

	for _, opt := range opts {
		opt(c)
	}

	return c
}

// ExecuteRequest performs the HTTP request and decodes the response.
func (c *Client) ExecuteRequest(ctx context.Context, urlStr string, target interface{}) error {
	// Wait for rate limiter
	if err := c.limiter.Wait(ctx); err != nil {
		return fmt.Errorf("rate limit wait error: %w", err)
	}

	separator := "?"
	if strings.Contains(urlStr, "?") {
		separator = "&"
	}
	fullURL := fmt.Sprintf("%s%sapikey=%s", urlStr, separator, c.apiKey)
	
	req, err := http.NewRequestWithContext(ctx, "GET", fullURL, nil)
	if err != nil {
		return err
	}

	resp, err := c.httpClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		bodyBytes, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("FMP API error (status: %s): %s", resp.Status, string(bodyBytes))
	}

	if err := json.NewDecoder(resp.Body).Decode(target); err != nil {
		return err
	}

	return nil
}

// ExecuteRequestCached performs a cached request.
func (c *Client) ExecuteRequestCached(ctx context.Context, urlStr string, target interface{}) error {
	// Check cache first
	c.cacheMu.RLock()
	if entry, ok := c.cache[urlStr]; ok && time.Now().Before(entry.expiresAt) {
		c.cacheMu.RUnlock()
		// Copy cached data to target using JSON marshaling
		// This is inefficient but simple for interface{} target
		data, _ := json.Marshal(entry.data)
		return json.Unmarshal(data, target)
	}
	c.cacheMu.RUnlock()

	// Execute request
	if err := c.ExecuteRequest(ctx, urlStr, target); err != nil {
		return err
	}

	// Store in cache
	c.cacheMu.Lock()
	c.cache[urlStr] = cacheEntry{
		data:      target, // Note: this stores the pointer if target is a pointer? No, interface{} stores value? 
		// If target is &MyStruct, entry.data becomes &MyStruct. Marshal/Unmarshal works.
		expiresAt: time.Now().Add(c.cacheTTL),
	}
	c.cacheMu.Unlock()

	return nil
}
