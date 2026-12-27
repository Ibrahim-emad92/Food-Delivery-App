package auth

import (
	"github.com/golang-jwt/jwt/v5"
	"net/http"
	"quickbite/analytics-service/lib/appcontext"
	apperr "quickbite/analytics-service/lib/errors"
	"strings"
)

func token(r *http.Request) string {
	if c, e := r.Cookie("access_token"); e == nil && c.Value != "" {
		return c.Value
	}
	h := r.Header.Get("Authorization")
	if strings.HasPrefix(h, "Bearer ") {
		return strings.TrimSpace(strings.TrimPrefix(h, "Bearer "))
	}
	return ""
}
func Authenticate(secret string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		raw := token(r)
		if raw == "" {
			writeErr(w, apperr.ErrUnauthenticated)
			return
		}
		claims := jwt.MapClaims{}
		t, e := jwt.ParseWithClaims(raw, claims, func(t *jwt.Token) (any, error) {
			if t.Method.Alg() != jwt.SigningMethodHS256.Alg() {
				return nil, jwt.ErrSignatureInvalid
			}
			return []byte(secret), nil
		})
		if e != nil || !t.Valid {
			writeErr(w, apperr.ErrUnauthenticated)
			return
		}
		c := appcontext.Claims{Role: asString(claims["role"]), UserID: int64(number(claims["userId"])), RestaurantID: int64(number(claims["restaurantId"])), RestaurantRole: asString(claims["restaurantRole"])}
		if ids, ok := claims["branchIds"].([]any); ok {
			for _, id := range ids {
				c.BranchIDs = append(c.BranchIDs, int64(number(id)))
			}
		}
		next.ServeHTTP(w, r.WithContext(appcontext.WithClaims(r.Context(), c)))
	})
}
func asString(v any) string { s, _ := v.(string); return s }
func number(v any) float64  { n, _ := v.(float64); return n }
func writeErr(w http.ResponseWriter, e *apperr.AppError) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(e.Status)
	_, _ = w.Write([]byte(`{"success":false,"error":{"code":"` + e.Code + `","message":"` + e.Message + `"}}`))
}
