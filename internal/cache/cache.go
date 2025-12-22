package cache

import (
	"sync"
	"time"
)

// Item represents a single cache item with data and expiration.
type Item struct {
	Value      interface{}
	Expiration int64 // Unix nanoseconds
}

// Cache is a thread-safe in-memory cache with TTL support.
type Cache struct {
	items map[string]Item
	mu    sync.RWMutex
}

// New creates a new Cache instance.
// Note: In a real production system, you might want to start a cleanup goroutine here.
// For this implementation, we will check expiration on access or use a separate cleanup method.
func New() *Cache {
	c := &Cache{
		items: make(map[string]Item),
	}
	
	// Start background cleanup
	go c.startCleanup()
	
	return c
}

// Set adds an item to the cache with a specific TTL.
func (c *Cache) Set(key string, value interface{}, ttl time.Duration) {
	expiration := time.Now().Add(ttl).UnixNano()

	c.mu.Lock()
	defer c.mu.Unlock()

	c.items[key] = Item{
		Value:      value,
		Expiration: expiration,
	}
}

// Get retrieves an item from the cache.
// Returns the value and a boolean indicating if found and valid.
func (c *Cache) Get(key string) (interface{}, bool) {
	c.mu.RLock()
	item, found := c.items[key]
	c.mu.RUnlock()

	if !found {
		return nil, false
	}

	if time.Now().UnixNano() > item.Expiration {
		// Item expired, delete it lazily?
		// Better not to modify in RLock. Let cleanup handle it or return false.
		return nil, false
	}

	return item.Value, true
}

// Delete removes an item from the cache.
func (c *Cache) Delete(key string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	delete(c.items, key)
}

// Clear removes all items from the cache.
func (c *Cache) Clear() {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.items = make(map[string]Item)
}

// startCleanup runs periodically to remove expired items.
func (c *Cache) startCleanup() {
	ticker := time.NewTicker(1 * time.Minute)
	defer ticker.Stop()

	for range ticker.C {
		c.cleanup()
	}
}

func (c *Cache) cleanup() {
	now := time.Now().UnixNano()

	c.mu.Lock()
	defer c.mu.Unlock()

	for k, v := range c.items {
		if now > v.Expiration {
			delete(c.items, k)
		}
	}
}
