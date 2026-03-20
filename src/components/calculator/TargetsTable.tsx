import type { Target } from '@/lib/calculator'
import { formatPrice, formatCapital } from '@/lib/format'

type TargetsTableProps = {
  targets: Target[]
}

export function TargetsTable({ targets }: TargetsTableProps) {
  return (
    <div className="table-responsive">
      <table className="table table-sm table-bordered mb-0">
        <thead>
          <tr>
            <th>R:R</th>
            <th className="text-end">Target Price</th>
            <th className="text-end">PnL</th>
          </tr>
        </thead>
        <tbody>
          {targets.map((target) => (
            <tr key={target.rrRatio}>
              <td>1:{target.rrRatio}</td>
              <td className="text-end">{formatPrice(target.price)}</td>
              <td className="text-end text-success">{formatCapital(target.pnl)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
