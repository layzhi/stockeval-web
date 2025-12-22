package server

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
)

func TestRequestID(t *testing.T) {
	gin.SetMode(gin.TestMode)
	r := gin.New()
	r.Use(RequestID())
	r.GET("/test", func(c *gin.Context) {
		id := c.Writer.Header().Get("X-Request-ID")
		if id == "" {
			t.Error("X-Request-ID header missing")
		}
		
		ctxID := c.GetString("RequestID")
		if ctxID == "" {
			t.Error("RequestID not set in context")
		}

		if id != ctxID {
			t.Error("Header ID and Context ID mismatch")
		}
		c.Status(200)
	})

	w := httptest.NewRecorder()
	req, _ := http.NewRequest("GET", "/test", nil)
	r.ServeHTTP(w, req)

	if w.Code != 200 {
		t.Errorf("Expected 200, got %d", w.Code)
	}
}
