package logic

import (
	"errors"
	"math"
)

// DCFInput represents the input parameters for Discounted Cash Flow calculation.
type DCFInput struct {
	InitialInvestment  float64   `json:"initialInvestment" binding:"required,min=0"`
	CashFlows          []float64 `json:"cashFlows" binding:"required,min=1"`
	DiscountRate       float64   `json:"discountRate" binding:"required,min=0"`
	GrowthRate         float64   `json:"growthRate"`
	TerminalGrowthRate float64   `json:"terminalGrowthRate"`
	Years              int       `json:"years" binding:"required,min=1"`
}

// DCFResult represents the output of the Discounted Cash Flow calculation.
type DCFResult struct {
	NPV                 float64     `json:"npv"`
	DiscountedCashFlows []float64 `json:"discountedCashFlows"`
	TerminalValue       float64     `json:"terminalValue"`
	TotalValue          float64     `json:"totalValue"`
}

// CalculateDCF performs the Discounted Cash Flow calculation.
func CalculateDCF(input DCFInput) (DCFResult, error) {
	if input.InitialInvestment < 0 {
		return DCFResult{}, errors.New("initial investment cannot be negative")
	}
	if len(input.CashFlows) == 0 {
		return DCFResult{}, errors.New("cash flows cannot be empty")
	}
	if input.DiscountRate <= 0 {
		return DCFResult{}, errors.New("discount rate must be greater than zero")
	}
	if input.Years < len(input.CashFlows) {
		return DCFResult{}, errors.New("number of years cannot be less than provided cash flows")
	}

	var discountedCashFlows []float64
	npv := -input.InitialInvestment

	for i, cf := range input.CashFlows {
		discountedCF := cf / math.Pow(1+input.DiscountRate, float64(i+1))
		discountedCashFlows = append(discountedCashFlows, discountedCF)
		npv += discountedCF
	}

	// Calculate terminal value for years beyond provided cash flows
	var terminalValue float64
	if input.Years > len(input.CashFlows) {
		lastCashFlowIndex := len(input.CashFlows) - 1
		lastCashFlow := input.CashFlows[lastCashFlowIndex]
		
		// Project cash flow for the next year after explicit cash flows
		projectedNextCashFlow := lastCashFlow * (1 + input.GrowthRate) 
		
		// Calculate terminal value at the end of the projection period
		// This assumes the growth rate continues indefinitely after the explicit forecast
		if input.DiscountRate <= input.TerminalGrowthRate {
			return DCFResult{}, errors.New("discount rate must be greater than terminal growth rate for stable growth model")
		}
		
		// Terminal value is calculated one year after the last explicit cash flow
		// and then discounted back to present value.
		// The `float64(len(input.CashFlows))` represents the end of the explicit forecast period.
		terminalValue = (projectedNextCashFlow / (input.DiscountRate - input.TerminalGrowthRate)) / math.Pow(1+input.DiscountRate, float64(len(input.CashFlows)))
		npv += terminalValue
	}

	totalValue := npv + input.InitialInvestment

	return DCFResult{
		NPV:                 npv,
		DiscountedCashFlows: discountedCashFlows,
		TerminalValue:       terminalValue,
		TotalValue:          totalValue,
	}, nil
}
