package server

import (
	"net/http"
	"os"
	"strings"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"stockeval-web/internal/logic" // Import the new logic package
)

func (s *Server) RegisterRoutes() http.Handler {
	r := gin.Default()

	allowedOrigins := os.Getenv("ALLOWED_ORIGINS")
	if allowedOrigins == "" {
		allowedOrigins = "http://localhost:5173"
	}

	r.Use(cors.New(cors.Config{
		AllowOrigins:     strings.Split(allowedOrigins, ","),
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"},
		AllowHeaders:     []string{"Accept", "Authorization", "Content-Type"},
		AllowCredentials: true,
		ExposeHeaders:    []string{"Content-Length"},
	}))

	r.GET("/", s.HelloWorldHandler)

	r.GET("/health", s.healthHandler)

	// Register logic-related routes
	s.setupLogicRoutes(r) // Call the new setupLogicRoutes method

	return r
}

func (s *Server) HelloWorldHandler(c *gin.Context) {
	resp := make(map[string]string)
	resp["message"] = "Hello World"

	c.JSON(http.StatusOK, resp)
}

func (s *Server) healthHandler(c *gin.Context) {
	c.JSON(http.StatusOK, s.db.Health())
}

// setupLogicRoutes sets up the routes related to DCF calculation and stock data.
func (s *Server) setupLogicRoutes(r *gin.Engine) {
	logicGroup := r.Group("/api/logic") // Use /api/logic as prefix
	{
		logicGroup.POST("/dcf", s.dcfHandler)
		logicGroup.GET("/stock/:symbol", s.stockHandler)
	}
}

// dcfHandler handles the DCF calculation request.
func (s *Server) dcfHandler(c *gin.Context) {
	var input logic.DCFInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result, err := logic.CalculateDCF(input)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}

// stockHandler handles the stock data fetching request.
func (s *Server) stockHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	if symbol == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "stock symbol is required"})
		return
	}

	// Placeholder for FetchStockData - as it was not implemented in stock_web
	// In a real scenario, this would involve an external API call or database lookup.
	stockData, err := s.fetchStockData(symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, stockData)
}

// fetchStockData is a placeholder function for fetching stock data.
// It should be replaced with actual implementation (e.g., calling an external API).
func (s *Server) fetchStockData(symbol string) (map[string]interface{}, error) {
	// For now, just return dummy data
	return map[string]interface{}{
		"symbol":  symbol,
		"price":   123.45,
		"company": "Placeholder Company",
		"currency": "USD",
	},
	nil
}
