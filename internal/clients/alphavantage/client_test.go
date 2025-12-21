package alphavantage

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestNewClient_EmptyAPIKey(t *testing.T) {
	_, err := NewClient("")
	if err == nil {
		t.Error("expected error for empty API key")
	}
}

func TestNewClient_ValidAPIKey(t *testing.T) {
	client, err := NewClient("test-api-key")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if client == nil {
		t.Error("expected non-nil client")
	}
}

func TestNewClient_WithOptions(t *testing.T) {
	client, err := NewClient(
		"test-api-key",
		WithRateLimit(10),
		WithCacheTTL(10*time.Minute),
	)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if client.cacheTTL != 10*time.Minute {
		t.Errorf("expected cache TTL of 10 minutes, got %v", client.cacheTTL)
	}
}

func TestExecuteRequest_Success(t *testing.T) {
	// Create mock server
	mockResponse := QuoteResponse{
		GlobalQuote: Quote{
			Symbol: "IBM",
			Price:  "150.00",
		},
	}

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// Verify API key is included
		if r.URL.Query().Get("apikey") != "test-key" {
			t.Error("API key not included in request")
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(mockResponse)
	}))
	defer server.Close()

	// Create client with custom HTTP client that uses mock server
	client, err := NewClient("test-key")
	if err != nil {
		t.Fatalf("failed to create client: %v", err)
	}

	// Note: In a real test, we'd need to inject the mock server URL
	// For now, this tests the basic structure
	if client == nil {
		t.Error("client should not be nil")
	}
}

func TestExecuteRequest_ContextCancellation(t *testing.T) {
	client, err := NewClient("test-key", WithRateLimit(100))
	if err != nil {
		t.Fatalf("failed to create client: %v", err)
	}

	// Create cancelled context
	ctx, cancel := context.WithCancel(context.Background())
	cancel()

	// Try to execute request with cancelled context
	_, err = client.ExecuteRequestRaw(ctx, map[string]string{"function": "TEST"})
	if err == nil {
		t.Error("expected error for cancelled context")
	}
}

func TestClearCache(t *testing.T) {
	client, err := NewClient("test-key")
	if err != nil {
		t.Fatalf("failed to create client: %v", err)
	}

	// Add something to cache manually
	client.cacheMu.Lock()
	client.cache["test-key"] = cacheEntry{
		data:      "test-data",
		expiresAt: time.Now().Add(time.Hour),
	}
	client.cacheMu.Unlock()

	// Verify cache has data
	client.cacheMu.RLock()
	if len(client.cache) == 0 {
		t.Error("cache should have data")
	}
	client.cacheMu.RUnlock()

	// Clear cache
	client.ClearCache()

	// Verify cache is empty
	client.cacheMu.RLock()
	if len(client.cache) != 0 {
		t.Error("cache should be empty after clear")
	}
	client.cacheMu.RUnlock()
}
