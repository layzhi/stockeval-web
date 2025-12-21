package fmp

// CompanyProfile represents the company profile data from FMP.
type CompanyProfile struct {
	Symbol      string  `json:"symbol"`
	Price       float64 `json:"price"`
	Beta        float64 `json:"beta"`
	VolAvg      int64   `json:"volAvg"`
	MktCap      float64 `json:"mktCap"`
	LastDiv     float64 `json:"lastDiv"`
	Range       string  `json:"range"`
	Changes     float64 `json:"changes"`
	CompanyName string  `json:"companyName"`
	Currency    string  `json:"currency"`
	Cik         string  `json:"cik"`
	Isin        string  `json:"isin"`
	Cusip       string  `json:"cusip"`
	Exchange    string  `json:"exchange"`
	Sector      string  `json:"sector"`
	Industry    string  `json:"industry"`
	Website     string  `json:"website"`
	Description string  `json:"description"`
	Ceo         string  `json:"ceo"`
	Image       string  `json:"image"`
}

// SearchResult represents a result from the search endpoint.
type SearchResult struct {
	Symbol          string `json:"symbol"`
	Name            string `json:"name"`
	Currency        string `json:"currency"`
	StockExchange   string `json:"stockExchange"`
	ExchangeShortName string `json:"exchangeShortName"`
}

// F13F represents a 13F filing record.
type F13F struct {
	FilingDate      string  `json:"filingDate"`
	AcceptanceTime  string  `json:"acceptanceTime"`
	PeriodOfReport  string  `json:"periodOfReport"`
	Cik             string  `json:"cik"`
	Company         string  `json:"company"` // Often "tick" in some endpoints, but let's check
    // The FMP 13F output structure requires check. Based on docs it usually returns a list of holdings for a specific CIK and Quarter.
    // However, the "Search 13F" might return a list of filings.
    // Let's implement a generic holding structure for the filings endpoint.
}

// F13FHolding represents a single holding record in a 13F filing.
type F13FHolding struct {
    AssetCategory       string  `json:"assetCategory"`
    Cusip              string  `json:"cusip"`
    Description        string  `json:"description"`
    Isin               string  `json:"isin"`
    Shares             int64   `json:"shares"`
    SoleVoting          int64   `json:"soleVoting"`
    SharedVoting        int64   `json:"sharedVoting"`
    NoneVoting          int64   `json:"noneVoting"`
    Value              int64   `json:"value"`
    PercentPortfolio    float64 `json:"percentPortfolio"`
    PercentSharesOut    float64 `json:"percentSharesOut"`
    Name               string  `json:"name"`
    TitleOfClass       string  `json:"titleOfClass"`
}
