package logic

import (
	"errors"
	"math"
)

type DCFInput struct {
	InitialInvestment  float64   `json:"initialInvestment"`
	CashFlows          []float64 `json:"cashFlows"`
	DiscountRate       float64   `json:"discountRate"`
	GrowthRate         float64   `json:"growthRate"`
	TerminalGrowthRate float64   `json:"terminalGrowthRate"`
	Years              int       `json:"years"`
}

type DCFResult struct {
	NPV                 float64   `json:"npv"`
	DiscountedCashFlows []float64 `json:"discountedCashFlows"`
	TerminalValue       float64   `json:"terminalValue"`
	TotalValue          float64   `json:"totalValue"`
}

func CalculateDCF(input DCFInput) (DCFResult, error) {
	if input.InitialInvestment < 0 {
		return DCFResult{}, errors.New("initial investment cannot be negative")
	}
	if len(input.CashFlows) == 0 {
		return DCFResult{}, errors.New("must provide cash flows")
	}
	if input.DiscountRate <= 0 {
		return DCFResult{}, errors.New("discount rate must be positive")
	}

	var dcfResult DCFResult
	dcfResult.DiscountedCashFlows = make([]float64, len(input.CashFlows))
	
	totalDiscountedCF := 0.0

	for i, cf := range input.CashFlows {
		discounted := cf / math.Pow(1+input.DiscountRate, float64(i+1))
		dcfResult.DiscountedCashFlows[i] = discounted
		totalDiscountedCF += discounted
	}

	// Calculate Terminal Value
	// TV = (Final Year CF * (1 + Terminal Growth Rate)) / (Discount Rate - Terminal Growth Rate)
	lastCF := input.CashFlows[len(input.CashFlows)-1]
	
	// Assumption: The formula often uses the last projected cash flow grown by terminal rate
	terminalValue := (lastCF * (1 + input.TerminalGrowthRate)) / (input.DiscountRate - input.TerminalGrowthRate)
	
	// TV needs to be discounted back to present value
	presentTerminalValue := terminalValue / math.Pow(1+input.DiscountRate, float64(len(input.CashFlows)))

	dcfResult.TerminalValue = terminalValue
	dcfResult.TotalValue = totalDiscountedCF + presentTerminalValue
	dcfResult.NPV = dcfResult.TotalValue - input.InitialInvestment

	return dcfResult, nil
}