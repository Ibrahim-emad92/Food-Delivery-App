package service

import (
	"context"
	"quickbite/analytics-service/app/analytics"
	"quickbite/analytics-service/app/analytics/repository"
	"strconv"
	"time"
)

type Analytics struct{ repo *repository.Repo }

func New(repo *repository.Repo) *Analytics { return &Analytics{repo: repo} }
func (s *Analytics) OnOrderPlaced(ctx context.Context, in analytics.OnOrderPlacedInput) error {
	t, e := time.Parse(time.RFC3339, in.Date)
	if e != nil {
		t, e = time.Parse("2006-01-02", in.Date)
	}
	if e != nil {
		return e
	}
	return s.repo.AddOrder(ctx, strconv.FormatInt(in.RestaurantID, 10), t.UTC().Format("2006-01-02"), in.Currency, in.Total, in.DeliveryMS)
}
func (s *Analytics) Days(ctx context.Context, id, from, to string) ([]analytics.RestaurantDayRow, error) {
	rows, e := s.repo.Days(ctx, id, from, to)
	if e != nil {
		return nil, e
	}
	out := make([]analytics.RestaurantDayRow, 0, len(rows))
	for _, r := range rows {
		avg := int64(0)
		if r.OrdersCount > 0 {
			avg = r.RevenueSum / r.OrdersCount
		}
		out = append(out, analytics.RestaurantDayRow{Date: r.Date, OrdersCount: r.OrdersCount, RevenueMinor: r.RevenueSum, Currency: r.Currency, AvgOrderMinor: avg})
	}
	return out, nil
}
func (s *Analytics) MarkSeen(ctx context.Context, id string) error { return s.repo.MarkSeen(ctx, id) }
