package appcontext

import "context"

type Claims struct {
	UserID         int64   `json:"userId"`
	Role           string  `json:"role"`
	RestaurantID   int64   `json:"restaurantId,omitempty"`
	RestaurantRole string  `json:"restaurantRole,omitempty"`
	BranchIDs      []int64 `json:"branchIds,omitempty"`
}
type key string

const (
	claimsKey      key = "claims"
	correlationKey key = "correlation_id"
)

func WithClaims(ctx context.Context, c Claims) context.Context {
	return context.WithValue(ctx, claimsKey, c)
}
func ClaimsFrom(ctx context.Context) (Claims, bool) {
	c, ok := ctx.Value(claimsKey).(Claims)
	return c, ok
}
func WithCorrelation(ctx context.Context, id string) context.Context {
	return context.WithValue(ctx, correlationKey, id)
}
func Correlation(ctx context.Context) string { v, _ := ctx.Value(correlationKey).(string); return v }
