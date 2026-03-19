export interface CalcInput {
  entryPrice: number
  stopLossPrice: number
  seedCapital: number
  multiplier: number
  compoundRate: number
  compoundRR: number
  feeRate: number
  maxProfitRounds: number
  maxLossRounds: number
}

export interface CalcResult {
  direction: 'LONG' | 'SHORT'
  pnlPercent: number
  leverage: number
  entryLeverage: number
  entryQty: number
  fee: number
  feePercent: number
  takeProfitPrice: number
  riskReward: number
  targetPrice: number
  splitStopLevels: { ratio: number; price: number }[]
  splitAllocations: {
    label: string
    ratio: number
    amount: number
    qty: number
  }[]
  compoundProfit: { round: number; capital: number }[]
  compoundLoss: { round: number; capital: number }[]
}

export const CALC_DEFAULTS: Omit<CalcInput, 'entryPrice' | 'stopLossPrice' | 'seedCapital'> = {
  multiplier: 3,
  compoundRate: 0.02,
  compoundRR: 1.5,
  feeRate: 0.001,
  maxProfitRounds: 33,
  maxLossRounds: 10,
}

const SPLIT_RATIOS = [
  { label: '1%', ratio: 0.01 },
  { label: '2%', ratio: 0.02 },
  { label: '5%', ratio: 0.05 },
  { label: '20%', ratio: 0.2 },
  { label: '3분할', ratio: 1 / 3 },
] as const

export function calculate(input: CalcInput): CalcResult {
  const {
    entryPrice, stopLossPrice, seedCapital, multiplier,
    compoundRate, compoundRR, feeRate, maxProfitRounds, maxLossRounds,
  } = input

  const direction: 'LONG' | 'SHORT' = entryPrice < stopLossPrice ? 'SHORT' : 'LONG'
  const diff = entryPrice - stopLossPrice

  const pnlPercent = (diff * 100) / entryPrice
  const leverage = 100 / pnlPercent
  const entryLeverage = leverage / 20
  const entryQty = Math.abs(leverage * multiplier)
  const fee = Math.abs(entryQty * feeRate)
  const feePercent = (fee * 100) / multiplier

  const riskReward = ((fee + multiplier) * 1.1 + fee) / multiplier
  const takeProfitPrice = entryPrice + diff * 1.5
  const targetPrice = entryPrice + diff * riskReward

  const splitStopLevels = Array.from({ length: 10 }, (_, i) => ({
    ratio: i + 1,
    price: entryPrice + diff * (i + 1),
  }))

  const splitAllocations = SPLIT_RATIOS.map((s) => ({
    label: s.label,
    ratio: s.ratio,
    amount: seedCapital * s.ratio,
    qty: seedCapital * s.ratio * leverage,
  }))

  const profitFactor = 1 + compoundRate * compoundRR
  const lossFactor = 1 - compoundRate

  const compoundProfit: { round: number; capital: number }[] = [
    { round: 0, capital: seedCapital },
  ]
  for (let i = 1; i <= maxProfitRounds; i++) {
    compoundProfit.push({
      round: i,
      capital: compoundProfit[i - 1].capital * profitFactor,
    })
  }

  const compoundLoss: { round: number; capital: number }[] = [
    { round: 0, capital: seedCapital },
  ]
  for (let i = 1; i <= maxLossRounds; i++) {
    compoundLoss.push({
      round: i,
      capital: compoundLoss[i - 1].capital * lossFactor,
    })
  }

  return {
    direction, pnlPercent, leverage, entryLeverage, entryQty,
    fee, feePercent, takeProfitPrice, riskReward, targetPrice,
    splitStopLevels, splitAllocations, compoundProfit, compoundLoss,
  }
}
