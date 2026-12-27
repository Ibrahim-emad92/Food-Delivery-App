package repository

import (
	"context"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
	"quickbite/analytics-service/app/analytics/entity"
	"time"
)

type Repo struct{ db *mongo.Database }

func New(db *mongo.Database) *Repo { return &Repo{db: db} }
func (r *Repo) MarkSeen(ctx context.Context, id string) error {
	_, e := r.db.Collection("event_ids").InsertOne(ctx, entity.EventID{EventID: id, ReceivedAt: time.Now().UTC()})
	return e
}
func (r *Repo) AddOrder(ctx context.Context, restaurant, date, currency string, total int64, deliveryMS int64) error {
	filter := bson.M{"restaurant_id": restaurant, "date": date}
	update := bson.M{"$set": bson.M{"currency": currency, "updated_at": time.Now().UTC()}, "$inc": bson.M{"orders_count": 1, "revenue_sum": total}}
	if deliveryMS > 0 {
		update["$inc"].(bson.M)["delivery_ms_sum"] = deliveryMS
		update["$inc"].(bson.M)["delivery_ms_count"] = 1
	}
	_, e := r.db.Collection("agg_restaurant_day").UpdateOne(ctx, filter, update, options.Update().SetUpsert(true))
	return e
}
func (r *Repo) Days(ctx context.Context, id, from, to string) ([]entity.RestaurantDay, error) {
	cur, e := r.db.Collection("agg_restaurant_day").Find(ctx, bson.M{"restaurant_id": id, "date": bson.M{"$gte": from, "$lte": to}}, options.Find().SetSort(bson.D{{Key: "date", Value: 1}}))
	if e != nil {
		return nil, e
	}
	defer cur.Close(ctx)
	out := []entity.RestaurantDay{}
	e = cur.All(ctx, &out)
	return out, e
}
