package messaging

import "context"

type Delivery struct {
	Body []byte
	Ack  func() error
	Nack func(bool, bool) error
}
type Handler func(context.Context, Delivery)
type Topology struct {
	Exchange, Queue, DLX, DLQ string
	Bindings                  []string
	Prefetch                  int
}
type Broker interface {
	Connect(context.Context) error
	Close() error
	Declare(Topology) error
	Consume(Topology, Handler) error
}
