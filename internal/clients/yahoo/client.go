package yahoo

import (
	"fmt"

	"github.com/wnjoon/go-yfinance/pkg/models"
	"github.com/wnjoon/go-yfinance/pkg/ticker"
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

type Quote struct {
	Symbol      string  `json:"symbol"`
	Price       float64 `json:"price"`
	Change      float64 `json:"change"`
	ChangePerc  float64 `json:"change_percent"`
	Volume      int64   `json:"volume"`
	PrevClose   float64 `json:"prev_close"`
	Open        float64 `json:"open"`
	High        float64 `json:"high"`
	Low         float64 `json:"low"`
	MarketCap   int64   `json:"market_cap"`
	PE          float64 `json:"pe"`
	EPS         float64 `json:"eps"`
	FiftyTwoHigh float64 `json:"fifty_two_high"`
	FiftyTwoLow  float64 `json:"fifty_two_low"`
}

type HistoryResponse struct {
	Symbol   string   `json:"symbol"`
	Candles  []Candle `json:"candles"`
	Note     string   `json:"note,omitempty"` // For warnings/errors that aren't fatal
}

func (c *Client) GetHistory(symbol, resultRange, interval string) (*HistoryResponse, error) {
	if resultRange == "" {
		resultRange = "1mo"
	}
	if interval == "" {
		interval = "1d"
	}

	// Create new ticker instance
	t, err := ticker.New(symbol)
	if err != nil {
		return nil, fmt.Errorf("failed to create ticker for %s: %w", symbol, err)
	}

	// Fetch history
	// Note: We use the History method which handles cookies/crumbs automatically
	bars, err := t.History(models.HistoryParams{
		Period:   resultRange,
		Interval: interval,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to fetch yahoo history for %s: %w", symbol, err)
	}

	candles := make([]Candle, 0, len(bars))
	for _, bar := range bars {
		candles = append(candles, Candle{
			Date:   bar.Date.Format("2006-01-02"),
			Open:   bar.Open,
			High:   bar.High,
			Low:    bar.Low,
			Close:  bar.Close,
			Volume: float64(bar.Volume),
		})
	}

	return &HistoryResponse{
		Symbol:  symbol,
		Candles: candles,
	}, nil
}

func (c *Client) GetQuote(symbol string) (*Quote, error) {
	t, err := ticker.New(symbol)
	if err != nil {
		return nil, fmt.Errorf("failed to create ticker: %w", err)
	}

	q, err := t.Quote()
	if err != nil {
		return nil, fmt.Errorf("failed to fetch quote: %w", err)
	}

	return &Quote{
		Symbol:       q.Symbol,
		Price:        q.RegularMarketPrice,
		Change:       q.RegularMarketChange,
		ChangePerc:   q.RegularMarketChangePercent,
		Volume:       q.RegularMarketVolume,
		PrevClose:    q.RegularMarketPreviousClose,
		Open:         q.RegularMarketOpen,
		High:         q.RegularMarketDayHigh,
		Low:          q.RegularMarketDayLow,
		MarketCap:    q.MarketCap,
		PE:           q.TrailingPE,
		EPS:          q.EpsTrailingTwelveMonths,
		FiftyTwoHigh: q.FiftyTwoWeekHigh,
		FiftyTwoLow:  q.FiftyTwoWeekLow,
	}, nil
}
