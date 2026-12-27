# Video scope and homework

## Built in the video

- Go service bootstrap, config, logging, middleware, Mongo and RabbitMQ providers.
- Idempotent Mongo indexes and event ID dedupe.
- `order.placed` → `agg_restaurant_day` upsert.
- Authenticated `GET /api/v1/analytics/restaurants/:restaurantId/days` with derived average order value.
- Core RBAC lookup with a five-minute in-process cache.

## Homework

- Add `agg_branch_day`, `agg_product_day`, and `agg_platform_day`.
- Handle `payment.completed`, `order.delivered`, and `order.rejected`. Events can arrive out of order, so delivered-before-placed needs a defined upsert strategy. Product aggregates need one operation per line item and should use Mongo `BulkWrite`.
- Add failures, delivery average, active restaurants, and four other read endpoints. Failure rate and delivery average derive from existing aggregate fields; they need no new collections.
- Consume `rbac.permissions_changed` and call `cache.Invalidate(role)`.
- Add `cmd/backfill-aggs/`.
