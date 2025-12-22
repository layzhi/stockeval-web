package server

import (
	"net/http"
	"os"
	"strings"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"stockeval-web/internal/logic"
)

func (s *Server) RegisterRoutes() http.Handler {
	r := gin.Default()

	allowedOrigins := os.Getenv("ALLOWED_ORIGINS")
	if allowedOrigins == "" {
		allowedOrigins = "http://localhost:5173,http://localhost:5174,http://localhost:5175"
	}

	r.Use(cors.New(cors.Config{
		AllowOrigins:     strings.Split(allowedOrigins, ","),
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"},
		AllowHeaders:     []string{"Accept", "Authorization", "Content-Type"},
		AllowCredentials: true,
		ExposeHeaders:    []string{"Content-Length", "X-Request-ID"},
	}))

	// Observability Middleware
	r.Use(RequestID())
	r.Use(RequestLogger())

	r.GET("/", s.HelloWorldHandler)
	r.GET("/health", s.healthHandler)

	// Register logic-related routes
	s.setupLogicRoutes(r)

	// Register FMP routes
	fmpGroup := r.Group("/api/fmp")
	{
		fmpGroup.GET("/profile/:symbol", s.getCompanyProfileHandler)
		fmpGroup.GET("/search", s.searchCompanyHandler)
		fmpGroup.GET("/13f/:cik", s.get13FHandler)
	}

	// Register Alpha Vantage routes
	s.setupAlphaVantageRoutes(r)

	// Register Yahoo routes
	s.setupYahooRoutes(r)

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

func (s *Server) getCompanyProfileHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	if symbol == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "symbol is required"})
		return
	}

	profile, err := s.fmpClient.Company.GetCompanyProfile(c.Request.Context(), symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, profile)
}

func (s *Server) searchCompanyHandler(c *gin.Context) {
	query := c.Query("q")
	if query == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "query param 'q' is required"})
		return
	}

	results, err := s.fmpClient.Company.SearchCompany(c.Request.Context(), query)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, results)
}

func (s *Server) get13FHandler(c *gin.Context) {
	cik := c.Param("cik")
	date := c.Query("date")

	if cik == "" || date == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "cik and date query param are required"})
		return
	}

	filings, err := s.fmpClient.Institutional.Get13F(c.Request.Context(), cik, date)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, filings)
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

	// Placeholder for FetchStockData
	stockData, err := s.fetchStockData(symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, stockData)
}

// fetchStockData is a placeholder function for fetching stock data.
func (s *Server) fetchStockData(symbol string) (map[string]interface{}, error) {
	return map[string]interface{}{
		"symbol":  symbol,
		"price":   123.45,
		"company": "Placeholder Company",
		"currency": "USD",
	}, nil
}
