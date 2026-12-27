package boot

import (
	"context"
	"errors"
	"fmt"
	"github.com/go-chi/chi/v5"
	"github.com/go-playground/validator/v10"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"quickbite/analytics-service/app/analytics/controller"
	"quickbite/analytics-service/app/analytics/dto"
	"quickbite/analytics-service/app/analytics/eventhandlers"
	"quickbite/analytics-service/app/analytics/repository"
	"quickbite/analytics-service/app/analytics/service"
	"quickbite/analytics-service/lib/config"
	"quickbite/analytics-service/lib/coreclient"
	"quickbite/analytics-service/lib/coreevents"
	httpx "quickbite/analytics-service/lib/http"
	"quickbite/analytics-service/lib/logger"
	"quickbite/analytics-service/lib/middleware"
	"quickbite/analytics-service/lib/rbac"
	"quickbite/analytics-service/pkg/messaging"
	mongopkg "quickbite/analytics-service/pkg/mongo"
	"syscall"
	"time"
)

func Run() {
	if e := run(); e != nil {
		slog.Error("service stopped", "error", e)
		os.Exit(1)
	}
}
func run() error {
	cfg, e := config.Load()
	if e != nil {
		return e
	}
	log := logger.New()
	slog.SetDefault(log)
	ctx, cancel := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer cancel()
	mc, e := mongopkg.Connect(ctx, cfg.MongoURI)
	if e != nil {
		return e
	}
	defer mongopkg.Disconnect(context.Background(), mc)
	db := mc.Database(cfg.MongoDatabase)
	if e = repository.EnsureIndexes(ctx, db); e != nil {
		return e
	}
	log.Info("mongo connected")
	repo := repository.New(db)
	svc := service.New(repo)
	broker := &messaging.AMQP{URL: cfg.RabbitURL}
	if e = broker.Connect(ctx); e != nil {
		return e
	}
	defer broker.Close()
	log.Info("rabbit connected")
	top := messaging.Topology{Exchange: cfg.RabbitExchange, Queue: cfg.RabbitQueue, DLX: cfg.RabbitDLX, DLQ: cfg.RabbitDLQ, Bindings: []string{"order.#", "payment.#"}, Prefetch: 32}
	consumer := coreevents.Consumer{Broker: broker, Topology: top, Deduper: repo, Log: log, Handlers: eventhandlers.Register(svc)}
	if e = consumer.Start(ctx); e != nil {
		return e
	}
	log.Info("event consumer started", "queue", top.Queue)
	core := coreclient.New(cfg.CoreURL, cfg.CoreAPIKey, 5*time.Second)
	rb := &coreclient.RBAC{Source: core, Cache: rbac.NewCache(cfg.RBACCacheTTL)}
	ctl := &controller.Controller{Service: svc, Validate: validator.New()}
	r := chi.NewRouter()
	r.Use(middleware.Correlation)
	r.Use(func(next http.Handler) http.Handler { return middleware.AccessLog(log, next) })
	r.Get("/health", func(w http.ResponseWriter, _ *http.Request) {
		httpx.SendSuccess(w, dto.HealthResponse{Status: "ok"})
	})
	r.Mount("/api/v1/analytics", controller.Routes(ctl, cfg.AccessSecret, rb))
	srv := &http.Server{Addr: fmt.Sprintf(":%d", cfg.Port), Handler: r, ReadHeaderTimeout: 5 * time.Second}
	go func() {
		<-ctx.Done()
		c, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = srv.Shutdown(c)
	}()
	log.Info("http listening", "port", cfg.Port)
	e = srv.ListenAndServe()
	if errors.Is(e, http.ErrServerClosed) {
		return nil
	}
	return e
}
