# AI prompts for homework

## Require understanding before code

> First inspect the relevant existing Node files and the current Go slice. Do not write code yet. Summarize the behavior, invariants, failure handling, and exact Node analogue with file paths. List uncertainties and ask focused questions only if they block implementation. Then wait for my approval to code.

## Ask for the analogue, then translation

> Find the closest Node implementation in `core-service` or `order-service`. Explain the TypeScript pattern with a short excerpt and path. Then translate the behavior into Go using this service's layers and naming rules. Identify where Go should differ and why before editing.

## Homework prompts

### Add an aggregate

> Add `agg_branch_day` following the restaurant aggregate end to end. First map entity, unique/range indexes, repository upsert, service projection, DTO, route contract, and tests/docs. Use the official mongo-driver only. Show how replays remain associative.

### Add an event

> Add `order.delivered` using the generic consumer and dedupe flow. Explain out-of-order delivery, including delivered-before-placed, and choose a deterministic upsert that cannot lose counts. Compare to `order.placed` before editing.

### Product bulk aggregation

> Add `agg_product_day` for an order with multiple items. Inspect payload shape first. Build one Mongo `BulkWrite` request per event and explain ordered/unordered choice, replay behavior, and partial failure handling.

### Add an endpoint

> Add the failure-rate endpoint. Prove whether existing fields are sufficient, define the zero-denominator behavior, and show the Node route/controller analogue. Do not introduce a collection unless the existing data cannot answer the contract.

### RBAC invalidation

> Add `rbac.permissions_changed`. Trace current permission cache reads and role key format; then implement a generic handler that calls `cache.Invalidate(role)`. Unknown event types must still ack-skip.

### Backfill

> Add `cmd/backfill-aggs/`. Inspect source access patterns and define bounded batches, checkpoint/restart behavior, and idempotency. Do not place the program under `play/` because it is an operational command.

## Meta-message

The skill being learned is not Go. It is directing an AI through a non-trivial implementation in a new language by anchoring it to a codebase you already know. Make the AI prove it understood the existing code before asking it to write new code.
