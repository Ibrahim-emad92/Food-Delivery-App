# System design

```text
core-service ── HTTP (RBAC permissions) ──▶ analytics-service
order-service ── outbox in shard transaction ──▶ RabbitMQ order.events
                                                  │ topic order.#, payment.#
                                                  ▼
                                        analytics consumer ──▶ MongoDB
                                                               ├─ event_ids
                                                               └─ agg_restaurant_day
Client ── JWT + GET ──▶ analytics-service ──▶ MongoDB ──▶ DTO envelope
```

## Flows

Order placement writes its outbox row in the same shard transaction as the order and items. A worker claims pending rows using `FOR UPDATE SKIP LOCKED`, publishes with a stable event ID, and marks dispatched. Analytics receives asynchronously, inserts the event ID, and increments the daily row. Reads are synchronous: JWT verification, role permission lookup (cached), Mongo query, service-layer average projection, response DTO.

## Failure modes

| Failure | Behavior |
| --- | --- |
| Mongo unavailable | Boot fails; delivery is nacked/requeued when dedupe cannot run |
| Rabbit unavailable | Boot fails and exits |
| Duplicate event ID | Unique index detects replay; consumer ack-skips |
| Unknown event type | Warn and ack-skip |
| Handler invalid payload | Nack to DLQ |
| Core RBAC unavailable | Endpoint returns 503; successful permissions are cached for five minutes |
| Process shutdown | HTTP server gets a bounded graceful shutdown; broker and Mongo clients close |

Mongo dedupe gives a durable uniqueness boundary alongside the aggregate database and its seven-day retention. Redis `SETNX` would be a separate store: a process could claim an ID in Redis and fail before Mongo changes, suppressing the retry; TTL and aggregate write outcomes can also drift independently. For robust handler retry semantics, homework should make the dedupe claim and aggregate update transactional where supported, or use an idempotent event ledger/status flow.
