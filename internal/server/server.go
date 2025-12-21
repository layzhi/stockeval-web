package server

import (
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"time"

	_ "github.com/joho/godotenv/autoload"

	"stockeval-web/internal/clients/alphavantage"
	"stockeval-web/internal/clients/fmp"
	"stockeval-web/internal/clients/yahoo"
	"stockeval-web/internal/config"
	"stockeval-web/internal/database"
)

type Server struct {
	port int

	db        database.Service
	fmpClient *fmp.Client
	avClient  *alphavantage.Client
	yahooClient *yahoo.Client
}

func NewServer() *http.Server {
	cfg, err := config.Load()
	if err != nil {
		slog.Error("Failed to load configuration", "error", err)
		os.Exit(1)
	}

	// Validate optional config and log warnings
	cfg.ValidateOptional()

	// Initialize FMP client
	fmpClient := fmp.NewClient(cfg.FMPAPIKey)
	if cfg.FMPAPIKey == "" {
		slog.Warn("FMP_API_KEY not set - FMP endpoints will not work")
	}

	// Initialize Alpha Vantage client with rate limiting
	var avClient *alphavantage.Client
	if cfg.AlphaVantageAPIKey != "" {
		avClient, err = alphavantage.NewClient(
			cfg.AlphaVantageAPIKey,
			alphavantage.WithRateLimit(cfg.AlphaVantageRateLimit),
		)
		if err != nil {
			slog.Error("Failed to create Alpha Vantage client", "error", err)
		}
	} else {
		slog.Warn("ALPHAVANTAGE_API_KEY not set - Alpha Vantage endpoints will not work")
	}

	NewServer := &Server{
		port:      cfg.Port,
		db:        database.New(),
		fmpClient: fmpClient,
		avClient:  avClient,
		yahooClient: yahoo.NewClient(),
	}

	// Declare Server config
	server := &http.Server{
		Addr:         fmt.Sprintf(":%d", NewServer.port),
		Handler:      NewServer.RegisterRoutes(),
		IdleTimeout:  time.Minute,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 30 * time.Second,
	}

	slog.Info("Server configured", "port", cfg.Port)

	return server
}
