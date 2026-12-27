package repository

import (
	"context"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
	"time"
)

func EnsureIndexes(ctx context.Context, db *mongo.Database) error {
	_, err := db.Collection("agg_restaurant_day").Indexes().CreateMany(ctx, []mongo.IndexModel{{Keys: bson.D{{Key: "restaurant_id", Value: 1}, {Key: "date", Value: 1}}, Options: options.Index().SetUnique(true).SetName("uq_restaurant_day")}, {Keys: bson.D{{Key: "date", Value: 1}, {Key: "restaurant_id", Value: 1}}, Options: options.Index().SetName("idx_date_restaurant")}})
	if err != nil {
		return err
	}
	_, err = db.Collection("event_ids").Indexes().CreateMany(ctx, []mongo.IndexModel{{Keys: bson.D{{Key: "event_id", Value: 1}}, Options: options.Index().SetUnique(true).SetName("uq_event_id")}, {Keys: bson.D{{Key: "received_at", Value: 1}}, Options: options.Index().SetExpireAfterSeconds(int32((7 * 24 * time.Hour).Seconds())).SetName("ttl_received_at")}})
	return err
}
