export interface CalcInput {
  entryPrice: number
  stopLossPrice: number
  seedCapital: number
  riskAmount: number
  compoundRate: number
  compoundRR: number
  maxProfitRounds: number
  maxLossRounds: number
}

export interface Target {
  rrRatio: number
  price: number
  pnl: number
}

export interface CalcResult {
  direction: 'LONG' | 'SHORT'
  entryQty: number
  entryValue: number
  riskAmount: number
  targets: Target[]
  compoundProfit: { round: number; capital: number }[]
  compoundLoss: { round: number; capital: number }[]
}

export const CALC_DEFAULTS = {
  compoundRate: 0.02,
  compoundRR: 1.5,
  maxProfitRounds: 33,
  maxLossRounds: 10,
} as const

export function calculate(input: CalcInput): CalcResult {
  const {
    entryPrice,
    stopLossPrice,
    seedCapital,
    riskAmount,
    compoundRate,
    compoundRR,
    maxProfitRounds,
    maxLossRounds,
  } = input

  const diff = entryPrice - stopLossPrice
  const absDiff = Math.abs(diff)
  const direction: 'LONG' | 'SHORT' = diff < 0 ? 'SHORT' : 'LONG'
  const entryQty = riskAmount / absDiff
  const entryValue = entryQty * entryPrice

  const targets: Target[] = Array.from({ length: 5 }, (_, i) => {
    const rrRatio = i + 1
    return {
      rrRatio,
      price: entryPrice + diff * rrRatio,
      pnl: entryQty * absDiff * rrRatio,
    }
  })

  const profitFactor = 1 + compoundRate * compoundRR

  const compoundProfit = Array.from({ length: maxProfitRounds + 1 }, (_, i) => ({
    round: i,
    capital: Math.round(seedCapital * profitFactor ** i),
  }))

  const lossFactor = 1 - compoundRate

  const compoundLoss = Array.from({ length: maxLossRounds + 1 }, (_, i) => ({
    round: i,
    capital: Math.round(seedCapital * lossFactor ** i),
  }))

  return {
    direction,
    entryQty,
    entryValue,
    riskAmount,
    targets,
    compoundProfit,
    compoundLoss,
  }
}
