package server

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func (s *Server) setupYahooRoutes(r *gin.Engine) {
	group := r.Group("/api/yahoo")
	{
		group.GET("/history/:symbol", s.getYahooHistoryHandler)
	}
}

func (s *Server) getYahooHistoryHandler(c *gin.Context) {
	symbol := c.Param("symbol")
	if symbol == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "symbol is required"})
		return
	}

	resultRange := c.Query("range")
	interval := c.Query("interval")

	history, err := s.yahooClient.GetHistory(symbol, resultRange, interval)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, history)
}
