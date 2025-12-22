package cache

import (
	"testing"
	"time"
)

func TestCache_SetGet(t *testing.T) {
	c := New()
	c.Set("key", "value", 5*time.Minute)

	val, found := c.Get("key")
	if !found {
		t.Error("Expected item to be found")
	}
	if val.(string) != "value" {
		t.Errorf("Expected 'value', got %v", val)
	}
}

func TestCache_Expiration(t *testing.T) {
	c := New()
	// Short TTL
	c.Set("key", "value", 1*time.Millisecond)

	// Wait for expiration
	time.Sleep(2 * time.Millisecond)

	_, found := c.Get("key")
	if found {
		t.Error("Expected item to be expired")
	}
}

func TestCache_Delete(t *testing.T) {
	c := New()
	c.Set("key", "value", 5*time.Minute)
	c.Delete("key")

	_, found := c.Get("key")
	if found {
		t.Error("Expected item to be deleted")
	}
}

func TestCache_Clear(t *testing.T) {
	c := New()
	c.Set("k1", "v1", 5*time.Minute)
	c.Set("k2", "v2", 5*time.Minute)
	c.Clear()

	if _, found := c.Get("k1"); found {
		t.Error("k1 should be deleted")
	}
	if _, found := c.Get("k2"); found {
		t.Error("k2 should be deleted")
	}
}
