import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { CompoundTable } from '../CompoundTable'

const PROFIT = [
  { round: 0, capital: 833989 },
  { round: 1, capital: 859009 },
  { round: 2, capital: 884779 },
]

const LOSS = [
  { round: 0, capital: 833989 },
  { round: 1, capital: 817309 },
  { round: 2, capital: 800963 },
]

describe('CompoundTable', () => {
  it('renders a table', () => {
    render(<CompoundTable compoundProfit={PROFIT} compoundLoss={LOSS} />)
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('renders column headers', () => {
    render(<CompoundTable compoundProfit={PROFIT} compoundLoss={LOSS} />)
    expect(screen.getByText(/round/i)).toBeInTheDocument()
    expect(screen.getByText(/profit/i)).toBeInTheDocument()
    expect(screen.getByText(/loss/i)).toBeInTheDocument()
  })

  it('renders round numbers', () => {
    render(<CompoundTable compoundProfit={PROFIT} compoundLoss={LOSS} />)
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('renders profit capitals formatted', () => {
    render(<CompoundTable compoundProfit={PROFIT} compoundLoss={LOSS} />)
    expect(screen.getByText('859,009')).toBeInTheDocument()
    expect(screen.getByText('884,779')).toBeInTheDocument()
  })

  it('renders loss capitals formatted', () => {
    render(<CompoundTable compoundProfit={PROFIT} compoundLoss={LOSS} />)
    expect(screen.getByText('817,309')).toBeInTheDocument()
    expect(screen.getByText('800,963')).toBeInTheDocument()
  })

  it('renders seed capital on round 0 for both columns', () => {
    render(<CompoundTable compoundProfit={PROFIT} compoundLoss={LOSS} />)
    // Both profit and loss start at 833,989
    const cells = screen.getAllByText('833,989')
    expect(cells).toHaveLength(2)
  })

  it('renders dash for loss rows beyond loss data length', () => {
    const shortLoss = [{ round: 0, capital: 833989 }]
    render(<CompoundTable compoundProfit={PROFIT} compoundLoss={shortLoss} />)
    const dashes = screen.getAllByText('-')
    expect(dashes.length).toBeGreaterThanOrEqual(2)
  })
})
