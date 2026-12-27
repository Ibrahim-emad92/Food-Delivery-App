package middleware

import (
	"github.com/google/uuid"
	"log/slog"
	"net/http"
	"quickbite/analytics-service/lib/appcontext"
	"time"
)

func Correlation(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id := r.Header.Get("X-Correlation-ID")
		if id == "" {
			id = uuid.NewString()
		}
		w.Header().Set("X-Correlation-ID", id)
		next.ServeHTTP(w, r.WithContext(appcontext.WithCorrelation(r.Context(), id)))
	})
}
func AccessLog(log *slog.Logger, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		log.Info("http request", "method", r.Method, "path", r.URL.Path, "duration", time.Since(start).String(), "correlation_id", appcontext.Correlation(r.Context()))
	})
}
