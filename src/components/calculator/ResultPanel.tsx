import type { CalcResult } from '@/lib/calculator'
import { formatQty, formatCapital } from '@/lib/format'

type ResultPanelProps = {
  result: CalcResult
}

export function ResultPanel({ result }: ResultPanelProps) {
  return (
    <div className="row g-2">
      <div className="col-6">
        <div className="card h-100 shadow-sm">
          <div className="card-body text-center py-3">
            <small className="text-secondary d-block mb-1">Entry qty</small>
            <div className="fw-bold">{formatQty(result.entryQty)}</div>
          </div>
        </div>
      </div>
      <div className="col-6">
        <div className="card h-100 shadow-sm">
          <div className="card-body text-center py-3">
            <small className="text-secondary d-block mb-1">Entry value</small>
            <div className="fw-bold">{formatCapital(result.entryValue)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
