# Node to Go mapping

Anchor each Go choice in the Node services, then translate the behavior rather than copying syntax.

| TypeScript idiom | Go idiom | Key difference |
| --- | --- | --- |
| `class Service` | `type Service struct` + `New` | Constructor explicitly sets dependencies |
| `@injectable()` / tsyringe | constructor wiring | No reflection container |
| `@IsString()` decorators | struct tags + validator | Tags describe constraints; call `Validate.Struct` |
| `Promise<T>` | `(T, error)` | Errors are ordinary return values |
| `throw AppError` | return `error` | Use stable typed errors and `errors.As` |
| `interface` | `interface` | A type satisfies it implicitly |
| module import path | package import | A directory is one package |
| `Date.toISOString()` | `time.Time.UTC().Format(time.RFC3339)` | Time zones are explicit |
| `JSON.stringify` | `json.Marshal` | Marshalling returns an error |
| Knex query builder | Mongo driver operations | Driver API is explicit; no ODM |
| Express middleware | `func(http.Handler) http.Handler` | Wrap handler values |
| env zod schema | config struct tags | `env.Parse` returns errors |
| logger wrapper | `*slog.Logger` | Structured key/value calls |
| Rabbit consumer callback | handler func + delivery ack | Ack/nack is explicit |
| `container.resolve` | explicit constructor call | Dependencies are visible at boot |

## Config

Node:

```ts
const schema = z.object({ PORT: z.string().default("4000") });
const env = schema.parse(process.env);
```

Go:

```go
type Config struct { Port int `env:"PORT" envDefault:"8080"` }
func Load() (Config, error) { var c Config; err := env.Parse(&c); return c, err }
```

## Logger

Node:

```ts
logger.info("order placed", { orderId, correlationId });
```

Go:

```go
log.Info("order placed", "order_id", orderID, "correlation_id", id)
```

## Auth

Node:

```ts
const claims = jwt.verify(token, env.jwt.accessSecret) as JWTPayload;
req.user = claims;
```

Go:

```go
claims := jwt.MapClaims{}
token, err := jwt.ParseWithClaims(raw, claims, keyFunc)
ctx := appcontext.WithClaims(r.Context(), parsedClaims)
```

The Go key function must reject algorithms other than HS256. Prefer cookie before Bearer so the existing browser session convention remains intact.

## Errors

Node:

```ts
throw new AppError("ANALYTICS_INVALID_DATE_RANGE", 400, "from must be <= to");
```

Go:

```go
var ErrInvalidDateRange = apperr.New("ANALYTICS_INVALID_DATE_RANGE", 400, "from must be on or before to")
return ErrInvalidDateRange
```

## DTOs

Node:

```ts
const dto = RestaurantDayResponseDTO.from(row);
return sendSuccess(res, dto);
```

Go:

```go
out := dto.RestaurantDayResponse{Date: row.Date, RevenueMinor: row.RevenueMinor}
httpx.SendSuccess(w, out)
```

## Repositories

Node:

```ts
await trx("events_outbox").insert({ event_type, payload });
```

Go:

```go
_, err := collection.UpdateOne(ctx, filter, update, options.Update().SetUpsert(true))
return err
```

Mongo has no Knex-like relational builder here. Keep BSON filters typed or explicit and make index assumptions visible.

## Services

Node:

```ts
async days(id: string): Promise<Row[]> { return repo.days(id); }
```

Go:

```go
func (s *Analytics) Days(ctx context.Context, id string) ([]Row, error) {
    return s.repo.Days(ctx, id)
}
```

Put projection and business rules here; return errors instead of throwing.

## Controllers

Node:

```ts
const rows = await service.days(req.params.restaurantId);
return sendSuccess(res, rows.map(DTO.from));
```

Go:

```go
func (c *Controller) Days(w http.ResponseWriter, r *http.Request) error {
    rows, err := c.Service.Days(r.Context(), id, from, to)
    if err != nil { return err }
    httpx.SendSuccess(w, responseDTOs(rows)); return nil
}
```

The error wrapper owns the envelope and status rendering.

## Routes

Node:

```ts
router.get("/restaurants/:restaurantId/days", authenticate, rbac("analytics:read"), controller.days);
```

Go:

```go
r.Get("/restaurants/{restaurantId}/days", wrappedHandler)
```

Chi uses braces and middleware wraps `http.Handler` values.

## Messaging

Node:

```ts
await broker.consume(topology, async msg => { await handler(payload); msg.ack(); });
```

Go:

```go
broker.Consume(topology, func(ctx context.Context, d Delivery) {
    if err := handler(ctx, payload); err != nil { _ = d.Nack(false, false); return }
    _ = d.Ack()
})
```

Always settle deliveries explicitly. Unknown event types are acknowledged after logging; malformed events and processing failures go to the DLQ.

## DI and boot

Node:

```ts
container.registerSingleton(TOKENS.OrderService, OrderService);
```

Go:

```go
repo := repository.New(db)
svc := service.New(repo)
controller := &controller.Controller{Service: svc, Validate: validator.New()}
```

The call graph is ordinary code in `lib/boot/boot.go`; `cmd/api/main.go` only calls `boot.Run()`.

## Common gotchas when porting

- Every Go call that can fail returns an error; don't ignore it at request boundaries.
- `context.Context` must flow into network and database calls for cancellation and deadlines.
- JWT JSON numbers decode as `float64` with `MapClaims`; convert intentionally.
- A Mongo unique index is the final dedupe arbiter; detect duplicate-key errors specifically.
- BSON and JSON tags are different contracts. Define both when both encodings matter.
- `defer` runs at function return, so don't defer per-item close in a long-running loop.
- A consumer that marks an ID before a failing aggregate write can suppress a retry. Design this failure boundary deliberately.
- Mongo index creation is not a relational migration; it is idempotent startup setup.

## When to break the mapping

Break the Node shape when Go's standard library or type system makes ownership clearer. Use a small interface at a Go package boundary instead of importing a concrete package. Return `(value, error)` instead of hiding errors in exceptions. Use Mongo atomic operators for associative counters rather than emulating SQL transactions. Keep the same externally visible behavior and contracts even when internals differ.
