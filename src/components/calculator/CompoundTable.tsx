import type { CalcResult } from '@/lib/calculator'
import { formatCapital } from '@/lib/format'

type CompoundTableProps = {
  compoundProfit: CalcResult['compoundProfit']
  compoundLoss: CalcResult['compoundLoss']
}

export function CompoundTable({ compoundProfit, compoundLoss }: CompoundTableProps) {
  const maxRounds = Math.max(compoundProfit.length, compoundLoss.length)
  const rows = Array.from({ length: maxRounds }, (_, i) => i)

  return (
    <div className="table-responsive">
      <table className="table table-sm table-bordered mb-0" style={{ fontSize: '0.85rem' }}>
        <thead>
          <tr>
            <th className="ps-3" style={{ width: '20%' }}>#</th>
            <th className="text-end text-success">Win</th>
            <th className="text-end pe-3 text-danger">Loss</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((i) => {
            const profit = compoundProfit[i]
            const loss = compoundLoss[i]
            return (
              <tr key={i}>
                <td className="ps-3 text-secondary">{i}</td>
                <td className="text-end">
                  {profit ? formatCapital(profit.capital) : '-'}
                </td>
                <td className="text-end pe-3">
                  {loss ? formatCapital(loss.capital) : '-'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
