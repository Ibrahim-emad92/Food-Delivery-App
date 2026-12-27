package httpclient

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"time"
)

type Client struct {
	HTTP    *http.Client
	Retries int
}

func New(timeout time.Duration, retries int) *Client {
	return &Client{HTTP: &http.Client{Timeout: timeout}, Retries: retries}
}
func (c *Client) Do(ctx context.Context, method, url string, in, out any) error {
	var body []byte
	var e error
	if in != nil {
		body, e = json.Marshal(in)
		if e != nil {
			return e
		}
	}
	for i := 0; i <= c.Retries; i++ {
		req, e := http.NewRequestWithContext(ctx, method, url, bytes.NewReader(body))
		if e != nil {
			return e
		}
		req.Header.Set("Content-Type", "application/json")
		res, e := c.HTTP.Do(req)
		if e != nil {
			return e
		}
		data, e := io.ReadAll(res.Body)
		res.Body.Close()
		if e != nil {
			return e
		}
		if res.StatusCode >= 500 && i < c.Retries {
			time.Sleep(time.Duration(i+1) * 100 * time.Millisecond)
			continue
		}
		if res.StatusCode/100 != 2 {
			return fmt.Errorf("http status %d: %s", res.StatusCode, data)
		}
		if out != nil {
			return json.Unmarshal(data, out)
		}
		return nil
	}
	return fmt.Errorf("http retries exhausted")
}
