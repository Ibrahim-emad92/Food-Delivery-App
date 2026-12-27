package messaging

import (
	"context"
	"github.com/rabbitmq/amqp091-go"
)

type AMQP struct {
	URL     string
	conn    *amqp091.Connection
	channel *amqp091.Channel
}

func (a *AMQP) Connect(context.Context) error {
	c, e := amqp091.Dial(a.URL)
	if e != nil {
		return e
	}
	ch, e := c.Channel()
	if e != nil {
		_ = c.Close()
		return e
	}
	a.conn = c
	a.channel = ch
	return nil
}
func (a *AMQP) Close() error {
	if a.channel != nil {
		_ = a.channel.Close()
	}
	if a.conn != nil {
		return a.conn.Close()
	}
	return nil
}
func (a *AMQP) Declare(t Topology) error {
	if e := a.channel.ExchangeDeclare(t.Exchange, "topic", true, false, false, false, nil); e != nil {
		return e
	}
	if t.DLX != "" {
		if e := a.channel.ExchangeDeclare(t.DLX, "topic", true, false, false, false, nil); e != nil {
			return e
		}
	}
	args := amqp091.Table{}
	if t.DLX != "" {
		args["x-dead-letter-exchange"] = t.DLX
	}
	if _, e := a.channel.QueueDeclare(t.Queue, true, false, false, false, args); e != nil {
		return e
	}
	for _, b := range t.Bindings {
		if e := a.channel.QueueBind(t.Queue, b, t.Exchange, false, nil); e != nil {
			return e
		}
	}
	if t.DLQ != "" {
		if _, e := a.channel.QueueDeclare(t.DLQ, true, false, false, false, nil); e != nil {
			return e
		}
		if t.DLX != "" {
			return a.channel.QueueBind(t.DLQ, "#", t.DLX, false, nil)
		}
	}
	if t.Prefetch > 0 {
		return a.channel.Qos(t.Prefetch, 0, false)
	}
	return nil
}
func (a *AMQP) Consume(t Topology, h Handler) error {
	ds, e := a.channel.Consume(t.Queue, "", false, false, false, false, nil)
	if e != nil {
		return e
	}
	go func() {
		for d := range ds {
			d := d
			h(context.Background(), Delivery{Body: d.Body, Ack: func() error { return d.Ack(false) }, Nack: func(requeue, multiple bool) error { return d.Nack(multiple, requeue) }})
		}
	}()
	return nil
}
