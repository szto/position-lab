import { describe, it, expect } from 'vitest'
import { calculate, type CalcInput, CALC_DEFAULTS } from '../calculator'

// Spec example: entry=74657, stopLoss=75998.9, seed=833989, riskAmount=16680
const SHORT_INPUT: CalcInput = {
  entryPrice: 74657,
  stopLossPrice: 75998.9,
  seedCapital: 833989,
  riskAmount: 16680,
  ...CALC_DEFAULTS,
}

// LONG case: entry > stopLoss
const LONG_INPUT: CalcInput = {
  entryPrice: 75998.9,
  stopLossPrice: 74657,
  seedCapital: 833989,
  riskAmount: 16680,
  ...CALC_DEFAULTS,
}

// Pre-calculated values:
// diff = 74657 - 75998.9 = -1341.9
// entryQty = 16680 / 1341.9 = 12.4302...
// pnlPercent = -1341.9 * 100 / 74657 = -1.7972...

describe('calculate()', () => {
  describe('direction detection', () => {
    it('detects SHORT when entryPrice < stopLossPrice', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.direction).toBe('SHORT')
    })

    it('detects LONG when entryPrice > stopLossPrice', () => {
      const result = calculate(LONG_INPUT)
      expect(result.direction).toBe('LONG')
    })
  })

  describe('core formulas (SHORT case)', () => {
    it('calculates entryQty = riskAmount / |diff|', () => {
      const result = calculate(SHORT_INPUT)
      // 16680 / |74657 - 75998.9| = 16680 / 1341.9 = 12.4302...
      expect(result.entryQty).toBeCloseTo(16680 / 1341.9, 4)
    })

    it('returns riskAmount from input', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.riskAmount).toBe(16680)
    })

    it('calculates entryValue = entryQty * entryPrice in USDT', () => {
      const result = calculate(SHORT_INPUT)
      const qty = 16680 / 1341.9
      expect(result.entryValue).toBeCloseTo(qty * 74657, 0)
    })

  })

  describe('core formulas (LONG case)', () => {
    it('calculates entryQty same formula for LONG', () => {
      const result = calculate(LONG_INPUT)
      // 16680 / |75998.9 - 74657| = 16680 / 1341.9
      expect(result.entryQty).toBeCloseTo(16680 / 1341.9, 4)
    })
  })

  describe('targets', () => {
    it('generates 5 targets with R:R ratios 1 through 5', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.targets).toHaveLength(5)
      expect(result.targets.map((t) => t.rrRatio)).toEqual([1, 2, 3, 4, 5])
    })

    it('calculates target price = entry + diff * rrRatio', () => {
      const result = calculate(SHORT_INPUT)
      // diff = 74657 - 75998.9 = -1341.9
      // R:R 1 → 74657 + (-1341.9) * 1 = 73315.1
      expect(result.targets[0].price).toBeCloseTo(73315.1, 1)
      // R:R 2 → 74657 + (-1341.9) * 2 = 71973.2
      expect(result.targets[1].price).toBeCloseTo(71973.2, 1)
      // R:R 5 → 74657 + (-1341.9) * 5 = 67947.5
      expect(result.targets[4].price).toBeCloseTo(67947.5, 1)
    })

    it('calculates target pnl = entryQty * |diff| * rrRatio', () => {
      const result = calculate(SHORT_INPUT)
      // qty = 16680 / 1341.9, pnl = qty * 1341.9 * rrRatio = riskAmount * rrRatio
      // R:R 1 → qty * diff * 1 = 16680
      expect(result.targets[0].pnl).toBeCloseTo(16680, 0)
      // R:R 2 → qty * diff * 2 = 33360
      expect(result.targets[1].pnl).toBeCloseTo(33360, 0)
      // R:R 5 → qty * diff * 5 = 83400
      expect(result.targets[4].pnl).toBeCloseTo(83400, 0)
    })

    it('calculates LONG targets above entry price', () => {
      const result = calculate(LONG_INPUT)
      for (const target of result.targets) {
        expect(target.price).toBeGreaterThan(LONG_INPUT.entryPrice)
      }
    })
  })

  describe('compound profit simulation', () => {
    it('generates maxProfitRounds + 1 entries (including round 0)', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.compoundProfit).toHaveLength(34) // 0..33
    })

    it('starts with seedCapital at round 0', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.compoundProfit[0]).toEqual({
        round: 0,
        capital: 833989,
      })
    })

    it('compounds with factor (1 + rate * RR) = 1.03 each round', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.compoundProfit[1].capital).toBeCloseTo(833989 * 1.03, 0)
      expect(result.compoundProfit[2].capital).toBeCloseTo(833989 * 1.03 ** 2, 0)
    })

    it('reaches expected value at round 10', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.compoundProfit[10].capital).toBeCloseTo(833989 * 1.03 ** 10, 0)
    })
  })

  describe('compound loss simulation', () => {
    it('generates maxLossRounds + 1 entries (including round 0)', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.compoundLoss).toHaveLength(11) // 0..10
    })

    it('starts with seedCapital at round 0', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.compoundLoss[0]).toEqual({
        round: 0,
        capital: 833989,
      })
    })

    it('deducts riskAmount each round', () => {
      const result = calculate(SHORT_INPUT)
      // round 1: 833989 - 16680 = 817309
      expect(result.compoundLoss[1].capital).toBe(833989 - 16680)
      // round 2: 833989 - 16680*2 = 800629
      expect(result.compoundLoss[2].capital).toBe(833989 - 16680 * 2)
    })

    it('reaches expected value at round 10', () => {
      const result = calculate(SHORT_INPUT)
      // 833989 - 16680*10 = 667189
      expect(result.compoundLoss[10].capital).toBe(833989 - 16680 * 10)
    })

    it('clamps to 0 when loss exceeds seedCapital', () => {
      const input: CalcInput = {
        ...SHORT_INPUT,
        seedCapital: 10000,
        riskAmount: 6000,
        maxLossRounds: 3,
      }
      const result = calculate(input)
      // round 2: 10000 - 6000*2 = -2000 → 0
      expect(result.compoundLoss[2].capital).toBe(0)
      expect(result.compoundLoss[3].capital).toBe(0)
    })
  })

  describe('edge cases', () => {
    it('handles very small price difference', () => {
      const input: CalcInput = {
        ...SHORT_INPUT,
        entryPrice: 50000,
        stopLossPrice: 50000.01,
      }
      const result = calculate(input)
      expect(result.direction).toBe('SHORT')
      expect(Number.isFinite(result.entryQty)).toBe(true)
    })

    it('handles custom maxProfitRounds and maxLossRounds', () => {
      const input: CalcInput = {
        ...SHORT_INPUT,
        maxProfitRounds: 5,
        maxLossRounds: 3,
      }
      const result = calculate(input)
      expect(result.compoundProfit).toHaveLength(6)
      expect(result.compoundLoss).toHaveLength(4)
    })

    it('handles custom compoundRate and compoundRR for profit', () => {
      const input: CalcInput = {
        ...SHORT_INPUT,
        compoundRate: 0.05,
        compoundRR: 2,
        maxProfitRounds: 1,
        maxLossRounds: 1,
      }
      const result = calculate(input)
      // profitFactor = 1 + 0.05 * 2 = 1.1
      expect(result.compoundProfit[1].capital).toBeCloseTo(833989 * 1.1, 0)
      // loss round 1: seedCapital - riskAmount = 833989 - 16680
      expect(result.compoundLoss[1].capital).toBe(833989 - 16680)
    })
  })
})
