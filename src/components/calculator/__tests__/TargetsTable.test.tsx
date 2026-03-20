import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { TargetsTable } from '../TargetsTable'

const TARGETS = [
  { rrRatio: 1, price: 73315.1, pnl: 16680 },
  { rrRatio: 2, price: 71973.2, pnl: 33360 },
  { rrRatio: 3, price: 70631.3, pnl: 50040 },
]

describe('TargetsTable', () => {
  it('renders a table', () => {
    render(<TargetsTable targets={TARGETS} />)
    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('renders column headers', () => {
    render(<TargetsTable targets={TARGETS} />)
    expect(screen.getByText(/r:r/i)).toBeInTheDocument()
    expect(screen.getByText(/target price/i)).toBeInTheDocument()
    expect(screen.getByText(/pnl/i)).toBeInTheDocument()
  })

  it('renders R:R ratio labels', () => {
    render(<TargetsTable targets={TARGETS} />)
    expect(screen.getByText('1:1')).toBeInTheDocument()
    expect(screen.getByText('1:2')).toBeInTheDocument()
    expect(screen.getByText('1:3')).toBeInTheDocument()
  })

  it('renders target prices formatted', () => {
    render(<TargetsTable targets={TARGETS} />)
    expect(screen.getByText('73,315.1')).toBeInTheDocument()
    expect(screen.getByText('71,973.2')).toBeInTheDocument()
  })

  it('renders pnl values formatted', () => {
    render(<TargetsTable targets={TARGETS} />)
    expect(screen.getByText('16,680')).toBeInTheDocument()
    expect(screen.getByText('33,360')).toBeInTheDocument()
    expect(screen.getByText('50,040')).toBeInTheDocument()
  })
})
