# Analytics service rules

## Mission

Read-only QuickBite analytics projection. Consume order/payment/delivery events, maintain day-grained rollups, and serve analytics reads. It owns no users, restaurants, products, orders, payments, deliveries, or operational writes. It never emits events.

## Locked stack

Go 1.21+, chi v5, official Mongo driver v1, RabbitMQ `amqp091-go`, `caarlos0/env/v11`, `log/slog`, validator v10, JWT v5, google UUID. No DI framework. Do not use GORM, Ent, ODMs, or DDL migrations. Mongo indexes are idempotently declared in module repositories.

## Folder structure

`cmd/api/main.go` delegates to `lib/boot.Run`. `pkg/` holds framework-free providers, `lib/` holds cross-cutting app glue, and `app/analytics/` holds module code. `play/` is gitignored. See [folder-structure](docs/folder-structure.md).

## Layering rules

- `app/` may import `lib/` and `pkg/`.
- `lib/` may import `pkg/`, config, and standard modules; it must not import `app/analytics`.
- `pkg/` must not import `lib/` or `app/`, env, globals, or app-specific names. Mongo connection code knows nothing about collections.
- Mongo driver calls belong in `app/analytics/repository/` only.
- Wire every singleton explicitly in `lib/boot/boot.go`; keep `cmd/api/main.go` tiny.

## Naming and types

Use Go package names in lowercase, exported types in `PascalCase`, local names in `camelCase`, and Mongo fields in `snake_case`. Never declare a new struct inside a service, controller, or repository file. Shared module types belong in `app/analytics/types.go`; infra types belong in the relevant `lib/*/types.go` or `payloads.go`.

## Response shape

Success: `{"success":true,"data":...}`. Error: `{"success":false,"error":{"code":"...","message":"..."}}`. Map through response DTOs; never expose entities. Money is integer minor units. Timestamps are ISO-8601 UTC. Average values are derived in services.

## Database rules

Use typed structs with `bson` tags and the official mongo-driver directly. Collections: `agg_restaurant_day`, `event_ids`; no SQL migrations. Create the unique `(restaurant_id,date)` and date range indexes plus unique event ID and seven-day received-at TTL indexes idempotently. Dedupe uses Mongo's unique index; duplicate-key means ack-and-skip. Store average components as sum and count.

## Cross-cutting infrastructure

JWT uses `ACCESS_SECRET`, HS256, cookie first then Bearer. Claims match core/order. RBAC permission lists come from core HTTP using `api-key`; cache by role for five minutes. Event handlers call `EventDeduper.MarkSeen(eventId)` before dispatch. Unknown event types warn and ack. Correlation IDs and structured access logs apply to HTTP. Shutdown closes HTTP, broker, and Mongo.

## Performance budget

One atomic upsert per event and one indexed query per read. Keep event payloads bounded. Don't fetch documents that the response does not need. Batch product rollups with `BulkWrite` in homework. Keep the AMQP prefetch bounded.

## What to avoid

- ORMs, ODMs, SQL-style migrations, and collection names in `pkg/mongo`.
- Business rules in controllers or repositories.
- Entity leakage in HTTP responses.
- Inline structs in service/controller/repository files.
- Redis-only idempotency, unknown-event DLQ storms, or event publishing from analytics.
- Wiring dependencies in `main.go`.

## Reference docs

- [System design](docs/system-design.md)
- [API contracts](docs/api-contracts.md)
- [Node-to-Go mapping](docs/node-to-go-mapping.md)
- [AI prompts](docs/ai-prompts.md)
- [Implementation plan](docs/implementation-plan.md)

## Out of scope

Branch/product/platform aggregates, payment/delivery/rejection handlers, permissions-changed consumer, the remaining read endpoints, backfill command, permission invalidation events, dashboards, and writes to operational stores.
