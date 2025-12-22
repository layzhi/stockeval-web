package server

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func (s *Server) setupYahooRoutes(r *gin.Engine) {
	group := r.Group("/api/yahoo")
	{
		group.GET("/history/:symbol", s.getYahooHistoryHandler)
		group.GET("/quote/:symbol", s.getYahooQuoteHandler)
	}
}

func (s *Server) getYahooHistoryHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	if symbol == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "symbol is required"})
		return
	}

	rng := c.DefaultQuery("range", "1mo")
	interval := c.DefaultQuery("interval", "1d")

	data, err := s.yahooClient.GetHistory(symbol, rng, interval)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, data)
}

func (s *Server) getYahooQuoteHandler(c *gin.Context) {
    symbol := c.Param("symbol")
    
    data, err := s.yahooClient.GetQuote(symbol)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, data)
}
