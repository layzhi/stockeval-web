package server

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// avClientRequired is middleware that checks if the Alpha Vantage client is initialized.
func (s *Server) avClientRequired() gin.HandlerFunc {
	return func(c *gin.Context) {
		if s.avClient == nil {
			c.JSON(http.StatusServiceUnavailable, gin.H{
				"error":   "Alpha Vantage API is not configured",
				"message": "Please set ALPHAVANTAGE_API_KEY environment variable",
			})
			c.Abort()
			return
		}
		c.Next()
	}
}

// setupAlphaVantageRoutes sets up the routes for Alpha Vantage API.
func (s *Server) setupAlphaVantageRoutes(r *gin.Engine) {
	avGroup := r.Group("/api/alphavantage")
	
	// Add middleware to check if client is configured
	avGroup.Use(s.avClientRequired())
	
	{
		// Core Stocks
		stocksGroup := avGroup.Group("/stocks")
		{
			stocksGroup.GET("/intraday/:symbol", s.avIntradayHandler)
			stocksGroup.GET("/daily/:symbol", s.avDailyHandler)
			stocksGroup.GET("/weekly/:symbol", s.avWeeklyHandler)
			stocksGroup.GET("/monthly/:symbol", s.avMonthlyHandler)
			stocksGroup.GET("/quote/:symbol", s.avQuoteHandler)
			stocksGroup.GET("/search", s.avSearchHandler)
		}

		// Options
		optionsGroup := avGroup.Group("/options")
		{
			optionsGroup.GET("/realtime/:symbol", s.avRealtimeOptionsHandler)
			optionsGroup.GET("/historical/:symbol", s.avHistoricalOptionsHandler)
		}

		// Fundamentals
		fundamentalsGroup := avGroup.Group("/fundamentals")
		{
			fundamentalsGroup.GET("/overview/:symbol", s.avOverviewHandler)
			fundamentalsGroup.GET("/income/:symbol", s.avIncomeStatementHandler)
			fundamentalsGroup.GET("/balance/:symbol", s.avBalanceSheetHandler)
			fundamentalsGroup.GET("/cashflow/:symbol", s.avCashFlowHandler)
			fundamentalsGroup.GET("/earnings/:symbol", s.avEarningsHandler)
		}

		// Commodities
		avGroup.GET("/commodities/:commodity", s.avCommodityHandler)

		// Economic Indicators
		avGroup.GET("/economic/:indicator", s.avEconomicHandler)

		// Technical Indicators
		avGroup.GET("/technical/:indicator/:symbol", s.avTechnicalHandler)

		// Crypto
		cryptoGroup := avGroup.Group("/crypto")
		{
			cryptoGroup.GET("/rate", s.avCryptoRateHandler)
			cryptoGroup.GET("/daily/:symbol", s.avCryptoDailyHandler)
			cryptoGroup.GET("/weekly/:symbol", s.avCryptoWeeklyHandler)
			cryptoGroup.GET("/monthly/:symbol", s.avCryptoMonthlyHandler)
		}
	}
}

// ===== Core Stocks Handlers =====

func (s *Server) avIntradayHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	interval := c.DefaultQuery("interval", "5min")
	adjusted := c.DefaultQuery("adjusted", "true") == "true"
	outputSize := c.Query("outputsize")

	data, err := s.avClient.GetIntradayTimeSeries(c.Request.Context(), symbol, interval, adjusted, outputSize)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avDailyHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	adjusted := c.DefaultQuery("adjusted", "true") == "true"
	outputSize := c.Query("outputsize")

	data, err := s.avClient.GetDailyTimeSeries(c.Request.Context(), symbol, adjusted, outputSize)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avWeeklyHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	adjusted := c.DefaultQuery("adjusted", "true") == "true"

	data, err := s.avClient.GetWeeklyTimeSeries(c.Request.Context(), symbol, adjusted)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avMonthlyHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	adjusted := c.DefaultQuery("adjusted", "true") == "true"

	data, err := s.avClient.GetMonthlyTimeSeries(c.Request.Context(), symbol, adjusted)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avQuoteHandler(c *gin.Context) {
	symbol := c.Param("symbol")

	data, err := s.avClient.GetQuote(c.Request.Context(), symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avSearchHandler(c *gin.Context) {
	keywords := c.Query("keywords")
	if keywords == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "keywords query param is required"})
		return
	}

	data, err := s.avClient.SearchSymbol(c.Request.Context(), keywords)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

// ===== Options Handlers =====

func (s *Server) avRealtimeOptionsHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	requireGreeks := c.DefaultQuery("require_greeks", "false") == "true"

	data, err := s.avClient.GetRealtimeOptions(c.Request.Context(), symbol, requireGreeks)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avHistoricalOptionsHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	date := c.Query("date")

	data, err := s.avClient.GetHistoricalOptions(c.Request.Context(), symbol, date)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

// ===== Fundamentals Handlers =====

func (s *Server) avOverviewHandler(c *gin.Context) {
	symbol := c.Param("symbol")

	data, err := s.avClient.GetCompanyOverview(c.Request.Context(), symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avIncomeStatementHandler(c *gin.Context) {
	symbol := c.Param("symbol")

	data, err := s.avClient.GetIncomeStatement(c.Request.Context(), symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avBalanceSheetHandler(c *gin.Context) {
	symbol := c.Param("symbol")

	data, err := s.avClient.GetBalanceSheet(c.Request.Context(), symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avCashFlowHandler(c *gin.Context) {
	symbol := c.Param("symbol")

	data, err := s.avClient.GetCashFlow(c.Request.Context(), symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avEarningsHandler(c *gin.Context) {
	symbol := c.Param("symbol")

	data, err := s.avClient.GetEarnings(c.Request.Context(), symbol)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

// ===== Commodities Handler =====

func (s *Server) avCommodityHandler(c *gin.Context) {
	commodity := c.Param("commodity")
	interval := c.DefaultQuery("interval", "monthly")
	ctx := c.Request.Context()

	var data interface{}
	var err error

	switch commodity {
	case "wti":
		data, err = s.avClient.GetWTI(ctx, interval)
	case "brent":
		data, err = s.avClient.GetBrent(ctx, interval)
	case "natural_gas":
		data, err = s.avClient.GetNaturalGas(ctx, interval)
	case "copper":
		data, err = s.avClient.GetCopper(ctx, interval)
	case "aluminum":
		data, err = s.avClient.GetAluminum(ctx, interval)
	case "wheat":
		data, err = s.avClient.GetWheat(ctx, interval)
	case "corn":
		data, err = s.avClient.GetCorn(ctx, interval)
	case "cotton":
		data, err = s.avClient.GetCotton(ctx, interval)
	case "sugar":
		data, err = s.avClient.GetSugar(ctx, interval)
	case "coffee":
		data, err = s.avClient.GetCoffee(ctx, interval)
	case "all":
		data, err = s.avClient.GetAllCommodities(ctx, interval)
	default:
		c.JSON(http.StatusBadRequest, gin.H{"error": "unsupported commodity: " + commodity})
		return
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

// ===== Economic Indicators Handler =====

func (s *Server) avEconomicHandler(c *gin.Context) {
	indicator := c.Param("indicator")
	interval := c.Query("interval")
	maturity := c.Query("maturity")
	ctx := c.Request.Context()

	var data interface{}
	var err error

	switch indicator {
	case "gdp":
		if interval == "" {
			interval = "annual"
		}
		data, err = s.avClient.GetRealGDP(ctx, interval)
	case "gdp_per_capita":
		data, err = s.avClient.GetRealGDPPerCapita(ctx)
	case "treasury_yield":
		data, err = s.avClient.GetTreasuryYield(ctx, interval, maturity)
	case "federal_funds_rate":
		data, err = s.avClient.GetFederalFundsRate(ctx, interval)
	case "cpi":
		data, err = s.avClient.GetCPI(ctx, interval)
	case "inflation":
		data, err = s.avClient.GetInflation(ctx)
	case "retail_sales":
		data, err = s.avClient.GetRetailSales(ctx)
	case "durables":
		data, err = s.avClient.GetDurables(ctx)
	case "unemployment":
		data, err = s.avClient.GetUnemployment(ctx)
	case "nonfarm_payroll":
		data, err = s.avClient.GetNonfarmPayroll(ctx)
	default:
		c.JSON(http.StatusBadRequest, gin.H{"error": "unsupported indicator: " + indicator})
		return
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

// ===== Technical Indicators Handler =====

func (s *Server) avTechnicalHandler(c *gin.Context) {
	indicator := c.Param("indicator")
	symbol := c.Param("symbol")
	interval := c.DefaultQuery("interval", "daily")
	timePeriod := c.DefaultQuery("time_period", "10")
	seriesType := c.DefaultQuery("series_type", "close")
	ctx := c.Request.Context()

	var data interface{}
	var err error

	switch indicator {
	case "sma":
		data, err = s.avClient.GetSMA(ctx, symbol, interval, timePeriod, seriesType)
	case "ema":
		data, err = s.avClient.GetEMA(ctx, symbol, interval, timePeriod, seriesType)
	case "wma":
		data, err = s.avClient.GetWMA(ctx, symbol, interval, timePeriod, seriesType)
	case "dema":
		data, err = s.avClient.GetDEMA(ctx, symbol, interval, timePeriod, seriesType)
	case "tema":
		data, err = s.avClient.GetTEMA(ctx, symbol, interval, timePeriod, seriesType)
	case "rsi":
		data, err = s.avClient.GetRSI(ctx, symbol, interval, timePeriod, seriesType)
	case "macd":
		data, err = s.avClient.GetMACD(ctx, symbol, interval, seriesType)
	case "stoch":
		data, err = s.avClient.GetStochastic(ctx, symbol, interval)
	case "adx":
		data, err = s.avClient.GetADX(ctx, symbol, interval, timePeriod)
	case "cci":
		data, err = s.avClient.GetCCI(ctx, symbol, interval, timePeriod)
	case "aroon":
		data, err = s.avClient.GetAROON(ctx, symbol, interval, timePeriod)
	case "bbands":
		data, err = s.avClient.GetBBANDS(ctx, symbol, interval, timePeriod, seriesType)
	case "ad":
		data, err = s.avClient.GetAD(ctx, symbol, interval)
	case "obv":
		data, err = s.avClient.GetOBV(ctx, symbol, interval)
	default:
		c.JSON(http.StatusBadRequest, gin.H{"error": "unsupported indicator: " + indicator})
		return
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

// ===== Crypto Handlers =====

func (s *Server) avCryptoRateHandler(c *gin.Context) {
	fromCurrency := c.Query("from")
	toCurrency := c.Query("to")

	if fromCurrency == "" || toCurrency == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "from and to query params are required"})
		return
	}

	data, err := s.avClient.GetCryptoExchangeRate(c.Request.Context(), fromCurrency, toCurrency)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avCryptoDailyHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	market := c.DefaultQuery("market", "USD")

	data, err := s.avClient.GetCryptoDaily(c.Request.Context(), symbol, market)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avCryptoWeeklyHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	market := c.DefaultQuery("market", "USD")

	data, err := s.avClient.GetCryptoWeekly(c.Request.Context(), symbol, market)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) avCryptoMonthlyHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	market := c.DefaultQuery("market", "USD")

	data, err := s.avClient.GetCryptoMonthly(c.Request.Context(), symbol, market)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}
