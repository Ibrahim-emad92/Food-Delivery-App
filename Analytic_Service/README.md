# QuickBite analytics-service

Teaching service in Go 1.21+, MongoDB, and RabbitMQ. It consumes `order.placed`, keeps daily restaurant aggregates, and serves one authenticated read endpoint.

## Prerequisites

- Go 1.21+
- MongoDB on `mongodb://localhost:27017`
- RabbitMQ on `amqp://guest:guest@localhost:5672/`

Copy `.env.example` to `.env` and set the same `ACCESS_SECRET` as the other services. The required local API run uses three terminals:

1. `go run ./cmd/api` — starts HTTP and the event consumer.
2. `go run ./play/mock-core` — serves local `analytics:read` permissions.
3. `go run ./play/publish-test` — publishes a sample `order.placed` event.

Mint a sample token with `go run ./play/mint-jwt`, and inspect Mongo with `go run ./play/check-mongo`. Expected logs are JSON with `mongo connected`, `rabbit connected`, `event consumer started`, and `http listening`. Health is `GET /health`; analytics is `GET /api/v1/analytics/restaurants/42/days?from=2026-01-01&to=2026-12-31`.

## Verify

```powershell
go build ./...
go vet ./...
```
