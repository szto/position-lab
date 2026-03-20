const priceFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

const capitalFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export function formatPrice(value: number): string {
  return priceFormatter.format(value)
}

export function formatCapital(value: number): string {
  return capitalFormatter.format(value)
}

export function formatPercent(value: number): string {
  return value.toFixed(2)
}

export function formatQty(value: number): string {
  return value.toFixed(6)
}
