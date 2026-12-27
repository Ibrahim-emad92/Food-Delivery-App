package controller

import (
	"github.com/go-chi/chi/v5"
	"github.com/go-playground/validator/v10"
	"net/http"
	"quickbite/analytics-service/app/analytics"
	"quickbite/analytics-service/app/analytics/dto"
	"quickbite/analytics-service/app/analytics/service"
	apperr "quickbite/analytics-service/lib/errors"
	httpx "quickbite/analytics-service/lib/http"
	"strconv"
	"time"
)

type Controller struct {
	Service  *service.Analytics
	Validate *validator.Validate
}

func (c *Controller) Days(w http.ResponseWriter, r *http.Request) error {
	id := chi.URLParam(r, "restaurantId")
	if n, err := strconv.ParseInt(id, 10, 64); err != nil || n <= 0 {
		return analytics.ErrInvalidRestaurantID
	}
	q := dto.RestaurantDaysRequest{RestaurantID: id, From: r.URL.Query().Get("from"), To: r.URL.Query().Get("to")}
	if e := c.Validate.Struct(q); e != nil {
		return apperr.ErrValidation
	}
	from, e := time.Parse("2006-01-02", q.From)
	if e != nil {
		return apperr.ErrValidation
	}
	to, e := time.Parse("2006-01-02", q.To)
	if e != nil {
		return apperr.ErrValidation
	}
	if from.After(to) {
		return analytics.ErrInvalidDateRange
	}
	rows, e := c.Service.Days(r.Context(), id, q.From, q.To)
	if e != nil {
		return e
	}
	out := make([]dto.RestaurantDayResponse, 0, len(rows))
	for _, v := range rows {
		out = append(out, dto.RestaurantDayResponse{Date: v.Date, OrdersCount: v.OrdersCount, RevenueMinor: v.RevenueMinor, Currency: v.Currency, AvgOrderMinor: v.AvgOrderMinor})
	}
	httpx.SendSuccess(w, out)
	return nil
}
