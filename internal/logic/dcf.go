package handler

import (
	"net/http"
	"stockeval-web/internal/logic"

	"github.com/gin-gonic/gin"
)

func CalculateDCF(c *gin.Context) {
	var input logic.DCFInput
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	result, err := logic.CalculateDCF(input)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, result)
}