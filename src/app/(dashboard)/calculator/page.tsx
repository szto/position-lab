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
      <h1 className="mb-4">Calculator</h1>

      <div className="card mb-4">
        <div className="card-body">
          <CalculatorForm onResult={setResult} />
        </div>
      </div>

      {result && (
        <>
          <div className="mb-4">
            <h5 className="mb-3">Results</h5>
            <ResultPanel result={result} />
          </div>

          <div className="mb-4">
            <h5 className="mb-3">Targets</h5>
            <div className="card">
              <div className="card-body p-0">
                <TargetsTable targets={result.targets} />
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h5 className="mb-3">Compound Simulation</h5>
            <div className="card">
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
