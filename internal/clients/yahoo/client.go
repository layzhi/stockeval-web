package yahoo

import (
	"fmt"

	"github.com/joetats/goFinance"
)

type Client struct{}

func NewClient() *Client {
	return &Client{}
}

type Candle struct {
	Date   string  `json:"date"`
	Open   float64 `json:"open"`
	High   float64 `json:"high"`
	Low    float64 `json:"low"`
	Close  float64 `json:"close"`
	Volume float64 `json:"volume"`
}

type HistoryResponse struct {
	Symbol  string   `json:"symbol"`
	Candles []Candle `json:"candles"`
}

func (c *Client) GetHistory(symbol, resultRange, interval string) (*HistoryResponse, error) {
	// Defaults if empty
	if resultRange == "" {
		resultRange = "1mo"
	}
	if interval == "" {
		interval = "1d"
	}

	// goFinance.GetTicker returns a Ticker struct with Dates and Indicators
	ticker, err := goFinance.GetTicker(symbol, resultRange, interval)
	if err != nil {
		return nil, fmt.Errorf("yahoo api error: %w", err)
	}

	opens := ticker.Indicators["open"]
	highs := ticker.Indicators["high"]
	lows := ticker.Indicators["low"]
	closes := ticker.Indicators["close"]
	volumes := ticker.Indicators["volume"]
	dates := ticker.Dates

	length := len(dates)
	candles := make([]Candle, 0, length)

	for i := 0; i < length; i++ {
		// Safety check for slice bounds, though they should match
		if i >= len(opens) || i >= len(highs) || i >= len(lows) || i >= len(closes) {
			break
		}
		
		vol := 0.0
		if i < len(volumes) {
			vol = volumes[i]
		}

		candles = append(candles, Candle{
			Date:   dates[i].Format("2006-01-02"), // YYYY-MM-DD
			Open:   opens[i],
			High:   highs[i],
			Low:    lows[i],
			Close:  closes[i],
			Volume: vol,
		})
	}

	return &HistoryResponse{
		Symbol:  symbol,
		Candles: candles,
	}, nil
}
