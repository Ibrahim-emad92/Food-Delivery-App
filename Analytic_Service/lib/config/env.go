package config

import (
	"bufio"
	"github.com/caarlos0/env/v11"
	"os"
	"strings"
	"time"
)

type Config struct {
	Port           int           `env:"PORT" envDefault:"8080"`
	MongoURI       string        `env:"MONGO_URI,required"`
	MongoDatabase  string        `env:"MONGO_DATABASE" envDefault:"quickbite_analytics"`
	RabbitURL      string        `env:"RABBITMQ_URL,required"`
	RabbitExchange string        `env:"RABBITMQ_ORDER_EVENTS_EXCHANGE" envDefault:"order.events"`
	RabbitQueue    string        `env:"RABBITMQ_ANALYTICS_QUEUE" envDefault:"analytics-service.order-events"`
	RabbitDLX      string        `env:"RABBITMQ_ORDER_EVENTS_DLX" envDefault:"order.events.dlx"`
	RabbitDLQ      string        `env:"RABBITMQ_ANALYTICS_DLQ" envDefault:"analytics-service.order-events.dlq"`
	AccessSecret   string        `env:"ACCESS_SECRET,required"`
	CoreURL        string        `env:"CORE_SERVICE_BASE_URL" envDefault:"http://localhost:4000"`
	CoreAPIKey     string        `env:"CORE_INTERNAL_API_KEY,required"`
	RBACCacheTTL   time.Duration `env:"RBAC_CACHE_TTL" envDefault:"5m"`
	HTTPTimeout    time.Duration `env:"HTTP_TIMEOUT" envDefault:"5s"`
}

func Load() (Config, error) {
	loadDotEnv(".env")
	var c Config
	err := env.Parse(&c)
	return c, err
}

func loadDotEnv(path string) {
	f, err := os.Open(path)
	if err != nil {
		return
	}
	defer f.Close()
	s := bufio.NewScanner(f)
	for s.Scan() {
		line := strings.TrimSpace(s.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		key, value, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		key, value = strings.TrimSpace(key), strings.TrimSpace(value)
		value = strings.Trim(value, "\"'")
		if _, exists := os.LookupEnv(key); !exists {
			_ = os.Setenv(key, value)
		}
	}
}
