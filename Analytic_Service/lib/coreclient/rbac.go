package coreclient

import (
	"context"
	"quickbite/analytics-service/lib/rbac"
)

type PermissionSource interface {
	Permissions(context.Context, string) ([]string, error)
}
type RBAC struct {
	Source PermissionSource
	Cache  *rbac.Cache
}

func (r *RBAC) Allows(ctx context.Context, role, permission string) (bool, error) {
	p, ok := r.Cache.Get(role)
	if !ok {
		values, e := r.Source.Permissions(ctx, role)
		if e != nil {
			return false, e
		}
		r.Cache.Set(role, values)
		p, _ = r.Cache.Get(role)
	}
	return p[permission], nil
}
