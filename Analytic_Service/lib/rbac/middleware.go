package rbac

import (
	"context"
	"net/http"
	"quickbite/analytics-service/lib/appcontext"
)

type Authorizer interface {
	Allows(ctx context.Context, role, permission string) (bool, error)
}

func Require(a Authorizer, permission string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		c, ok := appcontext.ClaimsFrom(r.Context())
		if !ok {
			w.WriteHeader(401)
			return
		}
		if c.Role == "system_admin" {
			next.ServeHTTP(w, r)
			return
		}
		allowed, e := a.Allows(r.Context(), c.RestaurantRole, permission)
		if e != nil {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(503)
			_, _ = w.Write([]byte(`{"success":false,"error":{"code":"CORE_RBAC_UNAVAILABLE","message":"Permission lookup failed"}}`))
			return
		}
		if allowed {
			next.ServeHTTP(w, r)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(403)
		_, _ = w.Write([]byte(`{"success":false,"error":{"code":"FORBIDDEN","message":"Permission denied"}}`))
	})
}
