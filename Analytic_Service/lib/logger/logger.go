package logger

import (
	"context"
	"log/slog"
	"os"
)

type key struct{}

func New() *slog.Logger { return slog.New(slog.NewJSONHandler(os.Stdout, nil)) }
func With(ctx context.Context, l *slog.Logger) context.Context {
	return context.WithValue(ctx, key{}, l)
}
func FromContext(ctx context.Context) *slog.Logger {
	if l, ok := ctx.Value(key{}).(*slog.Logger); ok {
		return l
	}
	return slog.Default()
}
