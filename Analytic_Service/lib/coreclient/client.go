package coreclient

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"time"
)

type Client struct {
	BaseURL, APIKey string
	HTTP            *http.Client
}

func New(base, key string, timeout time.Duration) *Client {
	return &Client{BaseURL: base, APIKey: key, HTTP: &http.Client{Timeout: timeout}}
}
func (c *Client) Permissions(ctx context.Context, role string) ([]string, error) {
	u := c.BaseURL + "/api/internal/rbac/permissions?role=" + url.QueryEscape(role)
	req, e := http.NewRequestWithContext(ctx, http.MethodGet, u, nil)
	if e != nil {
		return nil, e
	}
	req.Header.Set("api-key", c.APIKey)
	resp, e := c.HTTP.Do(req)
	if e != nil {
		return nil, e
	}
	defer resp.Body.Close()
	if resp.StatusCode/100 != 2 {
		return nil, fmt.Errorf("core permissions returned %s", resp.Status)
	}
	var out Envelope
	e = json.NewDecoder(resp.Body).Decode(&out)
	return out.Data.Permissions, e
}
