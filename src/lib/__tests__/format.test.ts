import { describe, it, expect } from 'vitest'
import { formatPrice, formatCapital, formatPercent, formatQty } from '../format'

describe('formatPrice', () => {
  it('formats to 1 decimal place', () => {
    expect(formatPrice(74657)).toBe('74,657.0')
  })

  it('rounds correctly', () => {
    expect(formatPrice(72644.15)).toBe('72,644.2')
  })

  it('handles zero', () => {
    expect(formatPrice(0)).toBe('0.0')
  })

  it('handles negative prices', () => {
    expect(formatPrice(-1234.56)).toBe('-1,234.6')
  })
})

describe('formatCapital', () => {
  it('formats with comma separators, no decimals', () => {
    expect(formatCapital(833989)).toBe('833,989')
  })

  it('rounds to integer', () => {
    expect(formatCapital(859008.67)).toBe('859,009')
  })

  it('handles zero', () => {
    expect(formatCapital(0)).toBe('0')
  })

  it('handles large numbers', () => {
    expect(formatCapital(1120811)).toBe('1,120,811')
  })
})

describe('formatPercent', () => {
  it('formats to 2 decimal places', () => {
    expect(formatPercent(-1.7972)).toBe('-1.80')
  })

  it('handles positive values', () => {
    expect(formatPercent(5.5)).toBe('5.50')
  })

  it('handles zero', () => {
    expect(formatPercent(0)).toBe('0.00')
  })
})

describe('formatQty', () => {
  it('formats to 6 decimal places', () => {
    expect(formatQty(166.905879)).toBe('166.905879')
  })

  it('pads with trailing zeros', () => {
    expect(formatQty(100)).toBe('100.000000')
  })

  it('handles small decimals', () => {
    expect(formatQty(0.16691)).toBe('0.166910')
  })
})
