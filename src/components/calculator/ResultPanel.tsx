import type { CalcResult } from '@/lib/calculator'
import { formatQty, formatCapital } from '@/lib/format'

type ResultPanelProps = {
  result: CalcResult
}

export function ResultPanel({ result }: ResultPanelProps) {
  return (
    <div className="row g-3">
      <div className="col-6 col-md-3">
        <div className="card h-100">
          <div className="card-body text-center">
            <small className="text-secondary">Entry qty</small>
            <div className="fw-bold mt-1">{formatQty(result.entryQty)}</div>
          </div>
        </div>
      </div>
      <div className="col-6 col-md-3">
        <div className="card h-100">
          <div className="card-body text-center">
            <small className="text-secondary">Entry value (USDT)</small>
            <div className="fw-bold mt-1">{formatCapital(result.entryValue)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
