package entity

import "time"

type RestaurantDay struct {
	RestaurantID    string    `bson:"restaurant_id"`
	Date            string    `bson:"date"`
	Currency        string    `bson:"currency"`
	OrdersCount     int64     `bson:"orders_count"`
	RevenueSum      int64     `bson:"revenue_sum"`
	DeliveryMSSum   int64     `bson:"delivery_ms_sum"`
	DeliveryMSCount int64     `bson:"delivery_ms_count"`
	UpdatedAt       time.Time `bson:"updated_at"`
}
type EventID struct {
	EventID    string    `bson:"event_id"`
	ReceivedAt time.Time `bson:"received_at"`
}
