package coreevents

import (
	"context"
	"encoding/json"
)

type Envelope struct {
	EventID       string          `json:"eventId"`
	EventType     string          `json:"eventType"`
	OccurredAt    string          `json:"occurredAt"`
	AggregateType string          `json:"aggregateType"`
	AggregateID   string          `json:"aggregateId"`
	Region        string          `json:"region"`
	Payload       json.RawMessage `json:"payload"`
}
type EventHandler func(context.Context, json.RawMessage) error
