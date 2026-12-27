# Implementation plan

## Video phases

1. **Read the Node patterns** — acceptance: explain outbox, consumer, auth, RBAC, and response DTO conventions with source paths.
2. **Scaffold Go boundaries** — acceptance: `go build ./...`; `pkg` has no app imports; boot wires dependencies.
3. **Connect Mongo and indexes** — acceptance: boot creates indexes idempotently and logs connection.
4. **Consume and dedupe** — acceptance: Rabbit topology has topic bindings and DLQ; repeated event ID ack-skips.
5. **Aggregate order.placed** — acceptance: sample total 2500 creates count 1/revenue 2500; second event yields count 2/revenue 4000.
6. **Auth and read endpoint** — acceptance: unauthorized cases return 401; permission-approved request returns DTO with derived average; invalid ranges and IDs return documented errors.

## Homework phases

7. Add branch, product, and platform aggregate entities, indexes, repos, and service methods.
8. Add completed, delivered, and rejected handlers; handle out-of-order events and product `BulkWrite`.
9. Add remaining endpoints and define derived metrics and edge cases.
10. Add RBAC permissions-changed invalidation.
11. Add bounded, restartable backfill command.

Each homework phase must update API contracts and include an end-to-end acceptance check.
