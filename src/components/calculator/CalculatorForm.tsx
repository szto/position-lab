'use client'

import { useState, useEffect } from 'react'
import { calculatorSchema } from '@/lib/schemas/calculator'
import { calculate, CALC_DEFAULTS, type CalcResult } from '@/lib/calculator'
import { loadSettings, type RiskMode } from '@/lib/settings'

type CalculatorFormProps = {
  onResult: (result: CalcResult) => void
}

const SEED_KEY = 'entry_calc_seed_capital'
const RISK_PCT_KEY = 'entry_calc_risk_pct'
const RISK_FIXED_KEY = 'entry_calc_risk_fixed'

export function CalculatorForm({ onResult }: CalculatorFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [direction, setDirection] = useState<'LONG' | 'SHORT' | null>(null)
  const [riskMode, setRiskMode] = useState<RiskMode>('percent')
  const [seedCapital, setSeedCapital] = useState('')
  const [riskPct, setRiskPct] = useState('2')
  const [riskFixed, setRiskFixed] = useState('')
  const [derivedAmount, setDerivedAmount] = useState<number | null>(null)

  useEffect(() => {
    const settings = loadSettings()
    setRiskMode(settings.riskMode)

    const savedSeed = localStorage.getItem(SEED_KEY)
    if (savedSeed) setSeedCapital(savedSeed)

    const savedPct = localStorage.getItem(RISK_PCT_KEY)
    if (savedPct) setRiskPct(savedPct)

    const savedFixed = localStorage.getItem(RISK_FIXED_KEY)
    if (savedFixed) setRiskFixed(savedFixed)
  }, [])

  // recompute derived amount whenever seed or pct changes in percent mode
  useEffect(() => {
    if (riskMode === 'percent') {
      const seed = Number(seedCapital)
      const pct = Number(riskPct)
      setDerivedAmount(seed > 0 && pct > 0 ? (seed * pct) / 100 : null)
    } else {
      setDerivedAmount(null)
    }
  }, [riskMode, seedCapital, riskPct])

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const seedValue = Number(formData.get('seedCapital'))

    let riskAmount: number
    let compoundRate: number

    if (riskMode === 'percent') {
      const pct = Number(formData.get('riskPct'))
      riskAmount = (seedValue * pct) / 100
      compoundRate = pct / 100
    } else {
      riskAmount = Number(formData.get('riskFixed'))
      compoundRate = seedValue > 0 ? riskAmount / seedValue : CALC_DEFAULTS.compoundRate
    }

    const raw = {
      entryPrice: Number(formData.get('entryPrice')),
      stopLossPrice: Number(formData.get('stopLossPrice')),
      seedCapital: seedValue,
      riskAmount,
      compoundRate,
      compoundRR: CALC_DEFAULTS.compoundRR,
    }

    const parsed = calculatorSchema.safeParse(raw)
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as string
        if (!fieldErrors[field]) fieldErrors[field] = issue.message
      }
      setErrors(fieldErrors)
      return
    }

    localStorage.setItem(SEED_KEY, String(seedValue))
    setSeedCapital(String(seedValue))

    if (riskMode === 'percent') {
      const pct = String(formData.get('riskPct'))
      localStorage.setItem(RISK_PCT_KEY, pct)
      setRiskPct(pct)
    } else {
      const fixed = String(formData.get('riskFixed'))
      localStorage.setItem(RISK_FIXED_KEY, fixed)
      setRiskFixed(fixed)
    }

    const result = calculate({
      ...parsed.data,
      maxProfitRounds: CALC_DEFAULTS.maxProfitRounds,
      maxLossRounds: CALC_DEFAULTS.maxLossRounds,
    })

    setDirection(result.direction)
    onResult(result)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-md-6">
          <label htmlFor="entryPrice" className="form-label">
            Entry price
          </label>
          <input
            type="number"
            id="entryPrice"
            name="entryPrice"
            className={`form-control${errors.entryPrice ? ' is-invalid' : ''}`}
            step="any"
          />
          {errors.entryPrice && (
            <div className="invalid-feedback">{errors.entryPrice}</div>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="stopLossPrice" className="form-label">
            Stop-loss price
          </label>
          <input
            type="number"
            id="stopLossPrice"
            name="stopLossPrice"
            className={`form-control${errors.stopLossPrice ? ' is-invalid' : ''}`}
            step="any"
          />
          {errors.stopLossPrice && (
            <div className="invalid-feedback">{errors.stopLossPrice}</div>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="seedCapital" className="form-label">
            Seed capital
          </label>
          <input
            type="number"
            id="seedCapital"
            name="seedCapital"
            className={`form-control${errors.seedCapital ? ' is-invalid' : ''}`}
            step="any"
            value={seedCapital}
            onChange={(e) => setSeedCapital(e.target.value)}
          />
          {errors.seedCapital && (
            <div className="invalid-feedback">{errors.seedCapital}</div>
          )}
        </div>

        {riskMode === 'percent' ? (
          <div className="col-md-6">
            <label htmlFor="riskPct" className="form-label">
              Risk ratio (%)
            </label>
            <div className="input-group">
              <input
                type="number"
                id="riskPct"
                name="riskPct"
                className={`form-control${errors.riskAmount ? ' is-invalid' : ''}`}
                step="0.1"
                min="0.1"
                max="100"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
              />
              <span className="input-group-text">%</span>
              {errors.riskAmount && (
                <div className="invalid-feedback">{errors.riskAmount}</div>
              )}
            </div>
            {derivedAmount !== null && derivedAmount > 0 && (
              <div className="form-text">
                Risk amount:{' '}
                {derivedAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </div>
            )}
          </div>
        ) : (
          <div className="col-md-6">
            <label htmlFor="riskFixed" className="form-label">
              Risk amount
            </label>
            <input
              type="number"
              id="riskFixed"
              name="riskFixed"
              className={`form-control${errors.riskAmount ? ' is-invalid' : ''}`}
              step="any"
              min="0"
              value={riskFixed}
              onChange={(e) => setRiskFixed(e.target.value)}
            />
            {errors.riskAmount && (
              <div className="invalid-feedback">{errors.riskAmount}</div>
            )}
          </div>
        )}
      </div>

      <div className="d-flex align-items-center gap-3 mt-3">
        {direction && (
          <span
            className={`badge ${direction === 'LONG' ? 'bg-success' : 'bg-danger'}`}
          >
            {direction}
          </span>
        )}
        <button type="submit" className="btn btn-primary">
          Calculate
        </button>
      </div>
    </form>
  )
}
