# Folder structure

```text
cmd/api/main.go                     tiny process entry point
pkg/mongo/                          generic Mongo connect/disconnect
pkg/messaging/                      broker interface and AMQP implementation
pkg/httpclient/                     reusable HTTP timeout/JSON/retry wrapper
lib/boot/                           explicit singleton wiring and shutdown
lib/config/                         env struct tags
lib/logger/                         JSON slog wrapper
lib/appcontext/                     claims and correlation context
lib/errors/                         stable errors and HTTP renderer
lib/http/                           success envelopes
lib/middleware/                     correlation and access logs
lib/auth/                           JWT and API key middleware
lib/rbac/                           permission cache and gate
lib/coreclient/                     synchronous permissions lookup
lib/coreevents/                     generic envelope and consumer
app/analytics/types.go              shared module types
app/analytics/entity/               Mongo document structs
app/analytics/repository/           Mongo queries and module indexes
app/analytics/service/              aggregation and projections
app/analytics/controller/           request handling and route binding
app/analytics/dto/                  wire request/response DTOs
app/analytics/eventhandlers/        event-to-service mapping
play/                               gitignored local helper binaries
docs/                               contracts and teaching references
```
