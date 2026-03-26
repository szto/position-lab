'use client'

import { useState } from 'react'
import { CalculatorForm } from '@/components/calculator/CalculatorForm'
import { ResultPanel } from '@/components/calculator/ResultPanel'
import { TargetsTable } from '@/components/calculator/TargetsTable'
import { CompoundTable } from '@/components/calculator/CompoundTable'
import type { CalcResult } from '@/lib/calculator'

export default function CalculatorPage() {
  const [result, setResult] = useState<CalcResult | null>(null)

  return (
    <div>
      <h1 className="mb-3 fs-4 fs-md-2">Calculator</h1>

      <div className="card mb-3 mb-md-4 shadow-sm">
        <div className="card-body p-3 p-md-4">
          <CalculatorForm onResult={setResult} />
        </div>
      </div>

      {result && (
        <>
          <div className="mb-3 mb-md-4">
            <h6 className="mb-2 text-secondary text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>Results</h6>
            <ResultPanel result={result} />
          </div>

          <div className="mb-3 mb-md-4">
            <h6 className="mb-2 text-secondary text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>Targets</h6>
            <div className="card shadow-sm">
              <div className="card-body p-0">
                <TargetsTable targets={result.targets} />
              </div>
            </div>
          </div>

          <div className="mb-3 mb-md-4">
            <h6 className="mb-2 text-secondary text-uppercase" style={{ fontSize: '0.75rem', letterSpacing: '0.05em' }}>Compound Simulation</h6>
            <div className="card shadow-sm">
              <div className="card-body p-0">
                <CompoundTable
                  compoundProfit={result.compoundProfit}
                  compoundLoss={result.compoundLoss}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
