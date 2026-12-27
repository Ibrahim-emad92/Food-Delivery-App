package rbac

import (
	"sync"
	"time"
)

type entry struct {
	permissions map[string]bool
	expires     time.Time
}
type Cache struct {
	mu    sync.Mutex
	items map[string]entry
	ttl   time.Duration
}

func NewCache(ttl time.Duration) *Cache { return &Cache{items: map[string]entry{}, ttl: ttl} }
func (c *Cache) Get(role string) (map[string]bool, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	v, ok := c.items[role]
	if !ok || time.Now().After(v.expires) {
		delete(c.items, role)
		return nil, false
	}
	return v.permissions, true
}
func (c *Cache) Set(role string, p []string) {
	m := map[string]bool{}
	for _, v := range p {
		m[v] = true
	}
	c.mu.Lock()
	c.items[role] = entry{m, time.Now().Add(c.ttl)}
	c.mu.Unlock()
}
func (c *Cache) Invalidate(role string) { c.mu.Lock(); delete(c.items, role); c.mu.Unlock() }
