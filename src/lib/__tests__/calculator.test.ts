import { describe, it, expect } from 'vitest'
import { calculate, type CalcInput, CALC_DEFAULTS } from '../calculator'

// Spec example: entry=74657, stopLoss=75998.9, seed=833989, multiplier=3
const SHORT_INPUT: CalcInput = {
  entryPrice: 74657,
  stopLossPrice: 75998.9,
  seedCapital: 833989,
  ...CALC_DEFAULTS,
}

// LONG case: entry > stopLoss
const LONG_INPUT: CalcInput = {
  entryPrice: 75998.9,
  stopLossPrice: 74657,
  seedCapital: 833989,
  ...CALC_DEFAULTS,
}

// Pre-calculated values from spec formulas:
// diff = 74657 - 75998.9 = -1341.9
// pnlPercent = -1341.9 * 100 / 74657 = -1.7972...
// leverage = 100 / pnlPercent = -55.637...
// entryLeverage = leverage / 20 = -2.7818...
// entryQty = abs(leverage * 3) = 166.912...
// fee = abs(entryQty * 0.001) = 0.16691...
// feePercent = fee * 100 / 3 = 5.5637...
// riskReward = ((fee + 3) * 1.1 + fee) / 3 = ((0.16691 + 3) * 1.1 + 0.16691) / 3 = 1.22...
// takeProfitPrice = 74657 + (-1341.9) * 1.5 = 72644.15
// targetPrice = 74657 + (-1341.9) * riskReward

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
    it('calculates pnlPercent correctly', () => {
      const result = calculate(SHORT_INPUT)
      // (74657 - 75998.9) * 100 / 74657 = -1.7972...
      expect(result.pnlPercent).toBeCloseTo(-1.7972, 3)
    })

    it('calculates leverage correctly', () => {
      const result = calculate(SHORT_INPUT)
      // 100 / -1.7972 = -55.637...
      expect(result.leverage).toBeCloseTo(-55.637, 2)
    })

    it('calculates entryLeverage correctly', () => {
      const result = calculate(SHORT_INPUT)
      // leverage / 20
      expect(result.entryLeverage).toBeCloseTo(-55.637 / 20, 2)
    })

    it('calculates entryQty as absolute value', () => {
      const result = calculate(SHORT_INPUT)
      // abs(leverage * multiplier)
      const leverage = 100 / ((-1341.9 * 100) / 74657)
      expect(result.entryQty).toBeCloseTo(Math.abs(leverage * 3), 4)
    })

    it('calculates fee correctly', () => {
      const result = calculate(SHORT_INPUT)
      // abs(entryQty * 0.001) = 0.16691
      expect(result.fee).toBeCloseTo(0.16691, 4)
    })

    it('calculates feePercent correctly', () => {
      const result = calculate(SHORT_INPUT)
      // fee * 100 / multiplier
      expect(result.feePercent).toBeCloseTo(0.16691 * 100 / 3, 2)
    })

    it('calculates riskReward correctly', () => {
      const result = calculate(SHORT_INPUT)
      // ((fee + multiplier) * 1.1 + fee) / multiplier
      const fee = Math.abs(Math.abs(100 / (-1341.9 * 100 / 74657)) * 3 * 0.001)
      const expected = ((fee + 3) * 1.1 + fee) / 3
      expect(result.riskReward).toBeCloseTo(expected, 4)
    })

    it('calculates takeProfitPrice correctly', () => {
      const result = calculate(SHORT_INPUT)
      // entryPrice + diff * 1.5 = 74657 + (-1341.9) * 1.5 = 72644.15
      expect(result.takeProfitPrice).toBeCloseTo(72644.15, 1)
    })

    it('calculates targetPrice correctly', () => {
      const result = calculate(SHORT_INPUT)
      // entryPrice + diff * riskReward
      const diff = 74657 - 75998.9
      expect(result.targetPrice).toBeCloseTo(74657 + diff * result.riskReward, 1)
    })
  })

  describe('core formulas (LONG case)', () => {
    it('has positive pnlPercent for LONG', () => {
      const result = calculate(LONG_INPUT)
      expect(result.pnlPercent).toBeGreaterThan(0)
    })

    it('has positive leverage for LONG', () => {
      const result = calculate(LONG_INPUT)
      expect(result.leverage).toBeGreaterThan(0)
    })

    it('calculates takeProfitPrice above entry for LONG', () => {
      const result = calculate(LONG_INPUT)
      // diff is positive, so TP > entry
      expect(result.takeProfitPrice).toBeGreaterThan(LONG_INPUT.entryPrice)
    })
  })

  describe('split stop levels', () => {
    it('generates 10 split stop levels', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.splitStopLevels).toHaveLength(10)
    })

    it('calculates 1:1 split stop level correctly', () => {
      const result = calculate(SHORT_INPUT)
      // entryPrice + diff * 1 = 74657 + (-1341.9) * 1 = 73315.1
      expect(result.splitStopLevels[0]).toEqual({
        ratio: 1,
        price: expect.closeTo(73315.1, 1),
      })
    })

    it('calculates 1:2 split stop level correctly', () => {
      const result = calculate(SHORT_INPUT)
      // 74657 + (-1341.9) * 2 = 71973.2
      expect(result.splitStopLevels[1]).toEqual({
        ratio: 2,
        price: expect.closeTo(71973.2, 1),
      })
    })

    it('calculates 1:10 split stop level correctly', () => {
      const result = calculate(SHORT_INPUT)
      // 74657 + (-1341.9) * 10 = 61238.0
      expect(result.splitStopLevels[9]).toEqual({
        ratio: 10,
        price: expect.closeTo(61238.0, 0),
      })
    })
  })

  describe('split allocations', () => {
    it('generates 5 allocation entries', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.splitAllocations).toHaveLength(5)
    })

    it('calculates 1% allocation correctly', () => {
      const result = calculate(SHORT_INPUT)
      const alloc = result.splitAllocations[0]
      expect(alloc.label).toBe('1%')
      expect(alloc.ratio).toBe(0.01)
      expect(alloc.amount).toBeCloseTo(833989 * 0.01, 0)
      expect(alloc.qty).toBeCloseTo(833989 * 0.01 * result.leverage, 0)
    })

    it('calculates 3-split allocation correctly', () => {
      const result = calculate(SHORT_INPUT)
      const alloc = result.splitAllocations[4]
      expect(alloc.label).toBe('3분할')
      expect(alloc.ratio).toBeCloseTo(1 / 3, 6)
      expect(alloc.amount).toBeCloseTo(833989 / 3, 0)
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
      // round 1 = 833989 * 1.03 = 859,008.67
      expect(result.compoundProfit[1].capital).toBeCloseTo(833989 * 1.03, 0)
      // round 2 = 859008.67 * 1.03
      expect(result.compoundProfit[2].capital).toBeCloseTo(833989 * 1.03 ** 2, 0)
    })

    it('reaches expected value at round 10', () => {
      const result = calculate(SHORT_INPUT)
      // 833989 * 1.03^10 = ~1,120,811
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

    it('compounds with factor (1 - rate) = 0.98 each round', () => {
      const result = calculate(SHORT_INPUT)
      expect(result.compoundLoss[1].capital).toBeCloseTo(833989 * 0.98, 0)
      expect(result.compoundLoss[2].capital).toBeCloseTo(833989 * 0.98 ** 2, 0)
    })

    it('reaches expected value at round 10', () => {
      const result = calculate(SHORT_INPUT)
      // 833989 * 0.98^10 = ~681,430
      expect(result.compoundLoss[10].capital).toBeCloseTo(833989 * 0.98 ** 10, 0)
    })
  })

  describe('edge cases', () => {
    it('handles entryPrice === stopLossPrice (division by zero)', () => {
      const input: CalcInput = {
        ...SHORT_INPUT,
        entryPrice: 50000,
        stopLossPrice: 50000,
      }
      const result = calculate(input)
      // pnlPercent = 0, leverage = Infinity
      expect(result.pnlPercent).toBe(0)
      expect(result.leverage).toBe(Infinity)
      expect(result.direction).toBe('LONG') // entryPrice not < stopLossPrice
    })

    it('handles very small price difference', () => {
      const input: CalcInput = {
        ...SHORT_INPUT,
        entryPrice: 50000,
        stopLossPrice: 50000.01,
      }
      const result = calculate(input)
      expect(result.direction).toBe('SHORT')
      expect(result.pnlPercent).toBeCloseTo(-0.00002, 5)
      expect(Number.isFinite(result.leverage)).toBe(true)
    })

    it('handles zero seed capital', () => {
      const input: CalcInput = {
        ...SHORT_INPUT,
        seedCapital: 0,
      }
      const result = calculate(input)
      expect(result.splitAllocations[0].amount).toBe(0)
      expect(result.compoundProfit[1].capital).toBe(0)
      expect(result.compoundLoss[1].capital).toBe(0)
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

    it('handles custom compoundRate and compoundRR', () => {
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
      // lossFactor = 1 - 0.05 = 0.95
      expect(result.compoundLoss[1].capital).toBeCloseTo(833989 * 0.95, 0)
    })
  })
})
