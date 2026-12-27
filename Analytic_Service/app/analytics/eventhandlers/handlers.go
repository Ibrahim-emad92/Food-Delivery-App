package eventhandlers

import (
	"context"
	"encoding/json"
	"quickbite/analytics-service/app/analytics"
	"quickbite/analytics-service/app/analytics/service"
	"quickbite/analytics-service/lib/coreevents"
)

func Register(s *service.Analytics) map[string]coreevents.EventHandler {
	return map[string]coreevents.EventHandler{"order.placed": func(ctx context.Context, raw json.RawMessage) error {
		var in analytics.OnOrderPlacedInput
		if e := json.Unmarshal(raw, &in); e != nil {
			return e
		}
		return s.OnOrderPlaced(ctx, in)
	}}
}
