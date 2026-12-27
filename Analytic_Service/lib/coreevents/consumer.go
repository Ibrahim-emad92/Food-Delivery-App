package coreevents

import (
	"context"
	"encoding/json"
	"go.mongodb.org/mongo-driver/mongo"
	"log/slog"
	"quickbite/analytics-service/pkg/messaging"
	"sync"
)

type EventDeduper interface {
	MarkSeen(context.Context, string) error
}
type Consumer struct {
	Broker   messaging.Broker
	Topology messaging.Topology
	Deduper  EventDeduper
	Log      *slog.Logger
	Handlers map[string]EventHandler
}

func (c *Consumer) Start(ctx context.Context) error {
	if e := c.Broker.Declare(c.Topology); e != nil {
		return e
	}
	return c.Broker.Consume(c.Topology, c.handle)
}
func (c *Consumer) handle(ctx context.Context, d messaging.Delivery) {
	var env Envelope
	if e := json.Unmarshal(d.Body, &env); e != nil {
		c.Log.Error("invalid event envelope", "error", e)
		_ = d.Nack(false, false)
		return
	}
	if env.EventID == "" || env.EventType == "" {
		_ = d.Nack(false, false)
		return
	}
	e := c.Deduper.MarkSeen(ctx, env.EventID)
	if e == mongo.ErrNoDocuments {
		_ = d.Ack()
		return
	}
	if e != nil {
		if mongo.IsDuplicateKeyError(e) {
			_ = d.Ack()
			return
		}
		c.Log.Error("event dedupe failed", "event_id", env.EventID, "error", e)
		_ = d.Nack(false, true)
		return
	}
	h, ok := c.Handlers[env.EventType]
	if !ok {
		c.Log.Warn("unknown event type, acking", "event_type", env.EventType)
		_ = d.Ack()
		return
	}
	if e = h(ctx, env.Payload); e != nil {
		c.Log.Error("event handler failed", "event_id", env.EventID, "error", e)
		_ = d.Nack(false, false)
		return
	}
	_ = d.Ack()
}

var _ sync.Locker
