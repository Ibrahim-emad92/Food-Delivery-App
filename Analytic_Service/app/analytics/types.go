package analytics

type OnOrderPlacedInput struct {
	RestaurantID int64  `json:"restaurantId"`
	Date         string `json:"placedAt"`
	Currency     string `json:"currency"`
	Total        int64  `json:"total"`
	DeliveryMS   int64  `json:"deliveryMs,omitempty"`
}
type RestaurantDayRow struct {
	Date          string `json:"date"`
	OrdersCount   int64  `json:"ordersCount"`
	RevenueMinor  int64  `json:"revenueMinor"`
	Currency      string `json:"currency"`
	AvgOrderMinor int64  `json:"avgOrderMinor"`
}
