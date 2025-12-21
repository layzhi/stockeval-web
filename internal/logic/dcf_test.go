package logic

import (
	"math"
	"testing"
)

func TestCalculateDCF_BasicCase(t *testing.T) {
	input := DCFInput{
		InitialInvestment:  100000,
		CashFlows:          []float64{20000, 25000, 30000, 35000, 40000},
		DiscountRate:       0.10,
		GrowthRate:         0.03,
		TerminalGrowthRate: 0.02,
		Years:              5,
	}

	result, err := CalculateDCF(input)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	// Verify discounted cash flows are calculated
	if len(result.DiscountedCashFlows) != 5 {
		t.Errorf("expected 5 discounted cash flows, got %d", len(result.DiscountedCashFlows))
	}

	// Verify first year DCF calculation: 20000 / (1 + 0.10)^1 = 18181.82
	expectedFirstDCF := 20000 / math.Pow(1.10, 1)
	if math.Abs(result.DiscountedCashFlows[0]-expectedFirstDCF) > 0.01 {
		t.Errorf("expected first DCF %.2f, got %.2f", expectedFirstDCF, result.DiscountedCashFlows[0])
	}

	// Verify terminal value is positive
	if result.TerminalValue <= 0 {
		t.Errorf("expected positive terminal value, got %.2f", result.TerminalValue)
	}

	// Verify total value is positive
	if result.TotalValue <= 0 {
		t.Errorf("expected positive total value, got %.2f", result.TotalValue)
	}
}

func TestCalculateDCF_NegativeInitialInvestment(t *testing.T) {
	input := DCFInput{
		InitialInvestment: -10000,
		CashFlows:         []float64{1000, 2000},
		DiscountRate:      0.10,
	}

	_, err := CalculateDCF(input)
	if err == nil {
		t.Error("expected error for negative initial investment")
	}
}

func TestCalculateDCF_EmptyCashFlows(t *testing.T) {
	input := DCFInput{
		InitialInvestment: 10000,
		CashFlows:         []float64{},
		DiscountRate:      0.10,
	}

	_, err := CalculateDCF(input)
	if err == nil {
		t.Error("expected error for empty cash flows")
	}
}

func TestCalculateDCF_ZeroDiscountRate(t *testing.T) {
	input := DCFInput{
		InitialInvestment: 10000,
		CashFlows:         []float64{1000, 2000},
		DiscountRate:      0,
	}

	_, err := CalculateDCF(input)
	if err == nil {
		t.Error("expected error for zero discount rate")
	}
}

func TestCalculateDCF_NegativeDiscountRate(t *testing.T) {
	input := DCFInput{
		InitialInvestment: 10000,
		CashFlows:         []float64{1000, 2000},
		DiscountRate:      -0.05,
	}

	_, err := CalculateDCF(input)
	if err == nil {
		t.Error("expected error for negative discount rate")
	}
}

func TestCalculateDCF_SingleCashFlow(t *testing.T) {
	input := DCFInput{
		InitialInvestment:  1000,
		CashFlows:          []float64{1100},
		DiscountRate:       0.10,
		TerminalGrowthRate: 0.02,
	}

	result, err := CalculateDCF(input)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	// Expected DCF: 1100 / 1.10 = 1000
	expectedDCF := 1100 / 1.10
	if math.Abs(result.DiscountedCashFlows[0]-expectedDCF) > 0.01 {
		t.Errorf("expected DCF %.2f, got %.2f", expectedDCF, result.DiscountedCashFlows[0])
	}
}

func TestCalculateDCF_NPVCalculation(t *testing.T) {
	input := DCFInput{
		InitialInvestment:  50000,
		CashFlows:          []float64{15000, 15000, 15000, 15000, 15000},
		DiscountRate:       0.08,
		TerminalGrowthRate: 0.02,
	}

	result, err := CalculateDCF(input)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}

	// NPV = TotalValue - InitialInvestment
	expectedNPV := result.TotalValue - 50000
	if math.Abs(result.NPV-expectedNPV) > 0.01 {
		t.Errorf("expected NPV %.2f, got %.2f", expectedNPV, result.NPV)
	}
}
