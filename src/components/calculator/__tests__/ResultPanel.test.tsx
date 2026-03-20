import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { ResultPanel } from '../ResultPanel'
import type { CalcResult } from '@/lib/calculator'

const RESULT: CalcResult = {
  direction: 'SHORT',
  entryQty: 12.4302,
  entryValue: 928155,
  riskAmount: 16680,
  targets: [],
  compoundProfit: [],
  compoundLoss: [],
}

describe('ResultPanel', () => {
  it('displays entry qty formatted', () => {
    render(<ResultPanel result={RESULT} />)
    expect(screen.getByText('12.430200')).toBeInTheDocument()
  })

  it('renders entry qty label', () => {
    render(<ResultPanel result={RESULT} />)
    expect(screen.getByText(/entry qty/i)).toBeInTheDocument()
  })

  it('displays entry value in USDT formatted', () => {
    render(<ResultPanel result={RESULT} />)
    expect(screen.getByText('928,155')).toBeInTheDocument()
  })

  it('renders entry value label', () => {
    render(<ResultPanel result={RESULT} />)
    expect(screen.getByText(/entry value/i)).toBeInTheDocument()
  })

  it('does not render direction', () => {
    render(<ResultPanel result={RESULT} />)
    expect(screen.queryByText(/direction/i)).not.toBeInTheDocument()
    expect(screen.queryByText('SHORT')).not.toBeInTheDocument()
  })

  it('does not render risk amount', () => {
    render(<ResultPanel result={RESULT} />)
    expect(screen.queryByText(/risk amount/i)).not.toBeInTheDocument()
  })
})
