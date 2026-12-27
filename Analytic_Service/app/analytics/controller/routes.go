package controller

import (
	"github.com/go-chi/chi/v5"
	"log/slog"
	"net/http"
	"quickbite/analytics-service/app/analytics"
	"quickbite/analytics-service/lib/auth"
	apperr "quickbite/analytics-service/lib/errors"
	"quickbite/analytics-service/lib/rbac"
)

func Routes(c *Controller, secret string, a rbac.Authorizer) http.Handler {
	r := chi.NewRouter()
	r.Group(func(r chi.Router) {
		r.Use(func(next http.Handler) http.Handler { return auth.Authenticate(secret, next) })
		r.Use(func(next http.Handler) http.Handler { return rbac.Require(a, analytics.PermAnalyticsRead, next) })
		r.Get("/restaurants/{restaurantId}/days", apperr.WrapHandler(slog.Default(), c.Days))
	})
	return r
}
