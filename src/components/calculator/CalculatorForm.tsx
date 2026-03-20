'use client'

import { useState, useEffect } from 'react'
import { calculatorSchema } from '@/lib/schemas/calculator'
import { calculate, CALC_DEFAULTS, type CalcResult } from '@/lib/calculator'

type CalculatorFormProps = {
  onResult: (result: CalcResult) => void
}

const SEED_KEY = 'entry_calc_seed_capital'
const RISK_KEY = 'entry_calc_risk_amount'

export function CalculatorForm({ onResult }: CalculatorFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [direction, setDirection] = useState<'LONG' | 'SHORT' | null>(null)
  const [seedCapital, setSeedCapital] = useState('')
  const [riskAmount, setRiskAmount] = useState('')

  useEffect(() => {
    const savedSeed = localStorage.getItem(SEED_KEY)
    if (savedSeed) setSeedCapital(savedSeed)
    const savedRisk = localStorage.getItem(RISK_KEY)
    if (savedRisk) setRiskAmount(savedRisk)
  }, [])

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const seedValue = Number(formData.get('seedCapital'))
    const raw = {
      entryPrice: Number(formData.get('entryPrice')),
      stopLossPrice: Number(formData.get('stopLossPrice')),
      seedCapital: seedValue,
      riskAmount: Number(formData.get('riskAmount')),
      compoundRate: CALC_DEFAULTS.compoundRate,
      compoundRR: CALC_DEFAULTS.compoundRR,
    }

    const parsed = calculatorSchema.safeParse(raw)
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as string
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message
        }
      }
      setErrors(fieldErrors)
      return
    }

    // Auto-save seed capital and risk amount
    localStorage.setItem(SEED_KEY, String(seedValue))
    setSeedCapital(String(seedValue))
    localStorage.setItem(RISK_KEY, String(parsed.data.riskAmount))
    setRiskAmount(String(parsed.data.riskAmount))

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
            defaultValue={seedCapital}
            key={seedCapital}
          />
          {errors.seedCapital && (
            <div className="invalid-feedback">{errors.seedCapital}</div>
          )}
        </div>

        <div className="col-md-6">
          <label htmlFor="riskAmount" className="form-label">
            Risk amount
          </label>
          <input
            type="number"
            id="riskAmount"
            name="riskAmount"
            className={`form-control${errors.riskAmount ? ' is-invalid' : ''}`}
            step="any"
            defaultValue={riskAmount}
            key={riskAmount}
          />
          {errors.riskAmount && (
            <div className="invalid-feedback">{errors.riskAmount}</div>
          )}
        </div>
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
