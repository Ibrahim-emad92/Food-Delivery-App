# API contracts

## `GET /api/v1/analytics/restaurants/{restaurantId}/days?from=YYYY-MM-DD&to=YYYY-MM-DD`

Requires access JWT in `access_token` cookie (preferred) or `Authorization: Bearer`. Core must grant the caller's `restaurantRole` the `analytics:read` permission; `system_admin` is allowed.

Success:

```json
{"success":true,"data":[{"date":"2026-12-22","ordersCount":2,"revenueMinor":4000,"currency":"EGP","avgOrderMinor":2000}]}
```

Dates are inclusive UTC calendar days. Empty range result is `[]`. Money is integer minor units; average is integer division in the service layer.

Errors all use `{"success":false,"error":{"code":"...","message":"..."}}`:

| Code | HTTP | Meaning |
| --- | ---: | --- |
| `UNAUTHENTICATED` | 401 | Missing, invalid, expired, or wrong-algorithm access token |
| `FORBIDDEN` | 403 | Caller lacks analytics permission |
| `VALIDATION_ERROR` | 400 | Missing/invalid date or malformed restaurant ID |
| `ANALYTICS_INVALID_DATE_RANGE` | 400 | `from` is after `to` |
| `CORE_RBAC_UNAVAILABLE` | 503 | Core permission lookup failed |
| `INTERNAL_ERROR` | 500 | Unexpected request failure |

`GET /health` returns `{"success":true,"data":{"status":"ok"}}`.
