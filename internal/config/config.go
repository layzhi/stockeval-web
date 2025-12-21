package config

import (
	"fmt"
	"os"
	"strconv"

	_ "github.com/joho/godotenv/autoload"
)

// Config holds all application configuration.
type Config struct {
	// Server settings
	Port           int
	AllowedOrigins string

	// API Keys
	FMPAPIKey         string
	AlphaVantageAPIKey string

	// Database settings
	DBHost     string
	DBPort     string
	DBUsername string
	DBPassword string
	DBName     string

	// Rate limiting
	AlphaVantageRateLimit int // requests per minute
}

// Load loads configuration from environment variables.
func Load() (*Config, error) {
	cfg := &Config{}

	// Server settings
	port, _ := strconv.Atoi(os.Getenv("PORT"))
	if port == 0 {
		port = 8080
	}
	cfg.Port = port
	cfg.AllowedOrigins = getEnvWithDefault("ALLOWED_ORIGINS", "http://localhost:5173")

	// API Keys
	cfg.FMPAPIKey = os.Getenv("FMP_API_KEY")
	cfg.AlphaVantageAPIKey = os.Getenv("ALPHAVANTAGE_API_KEY")

	// Database settings
	cfg.DBHost = os.Getenv("BLUEPRINT_DB_HOST")
	cfg.DBPort = os.Getenv("BLUEPRINT_DB_PORT")
	cfg.DBUsername = os.Getenv("BLUEPRINT_DB_USERNAME")
	cfg.DBPassword = os.Getenv("BLUEPRINT_DB_PASSWORD")
	cfg.DBName = os.Getenv("BLUEPRINT_DB_DATABASE")

	// Rate limiting (default: 5 requests per minute for free tier)
	rateLimit, _ := strconv.Atoi(os.Getenv("ALPHAVANTAGE_RATE_LIMIT"))
	if rateLimit == 0 {
		rateLimit = 5
	}
	cfg.AlphaVantageRateLimit = rateLimit

	return cfg, nil
}

// Validate checks that required configuration values are set.
func (c *Config) Validate() error {
	var missingFields []string

	if c.FMPAPIKey == "" {
		missingFields = append(missingFields, "FMP_API_KEY")
	}
	if c.AlphaVantageAPIKey == "" {
		missingFields = append(missingFields, "ALPHAVANTAGE_API_KEY")
	}

	if len(missingFields) > 0 {
		return fmt.Errorf("missing required environment variables: %v", missingFields)
	}

	return nil
}

// ValidateOptional logs warnings for missing optional configuration.
func (c *Config) ValidateOptional() {
	if c.DBHost == "" {
		fmt.Println("INFO: Database not configured (BLUEPRINT_DB_HOST not set)")
	}
}

func getEnvWithDefault(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
