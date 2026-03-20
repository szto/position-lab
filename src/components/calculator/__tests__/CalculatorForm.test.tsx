import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CalculatorForm } from '../CalculatorForm'

const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((_key: string): string | null => store[_key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    clear: () => { store = {} },
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock })

describe('CalculatorForm', () => {
  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  it('renders all input fields', () => {
    render(<CalculatorForm onResult={vi.fn()} />)

    expect(screen.getByLabelText(/entry price/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/stop-loss price/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/seed capital/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/risk amount/i)).toBeInTheDocument()
  })

  it('renders a calculate button', () => {
    render(<CalculatorForm onResult={vi.fn()} />)

    expect(screen.getByRole('button', { name: /calculate/i })).toBeInTheDocument()
  })

  it('shows validation error when entry price equals stop-loss', async () => {
    const user = userEvent.setup()
    render(<CalculatorForm onResult={vi.fn()} />)

    await user.type(screen.getByLabelText(/entry price/i), '50000')
    await user.type(screen.getByLabelText(/stop-loss price/i), '50000')
    await user.type(screen.getByLabelText(/seed capital/i), '100000')
    await user.type(screen.getByLabelText(/risk amount/i), '1000')
    await user.click(screen.getByRole('button', { name: /calculate/i }))

    await waitFor(() => {
      expect(screen.getByText(/must differ/i)).toBeInTheDocument()
    })
  })

  it('shows validation error for empty required fields', async () => {
    const user = userEvent.setup()
    const onResult = vi.fn()
    render(<CalculatorForm onResult={onResult} />)

    await user.click(screen.getByRole('button', { name: /calculate/i }))

    await waitFor(() => {
      expect(onResult).not.toHaveBeenCalled()
    })
    const feedbacks = document.querySelectorAll('.invalid-feedback')
    expect(feedbacks.length).toBeGreaterThan(0)
  })

  it('calls onResult with CalcResult on valid input', async () => {
    const onResult = vi.fn()
    const user = userEvent.setup()
    render(<CalculatorForm onResult={onResult} />)

    await user.type(screen.getByLabelText(/entry price/i), '74657')
    await user.type(screen.getByLabelText(/stop-loss price/i), '75998.9')
    await user.type(screen.getByLabelText(/seed capital/i), '833989')
    await user.type(screen.getByLabelText(/risk amount/i), '16680')
    await user.click(screen.getByRole('button', { name: /calculate/i }))

    await waitFor(() => {
      expect(onResult).toHaveBeenCalledTimes(1)
      const result = onResult.mock.calls[0][0]
      expect(result.direction).toBe('SHORT')
      expect(result.entryQty).toBeCloseTo(16680 / 1341.9, 2)
    })
  })

  it('displays direction badge after calculation', async () => {
    const user = userEvent.setup()
    render(<CalculatorForm onResult={vi.fn()} />)

    await user.type(screen.getByLabelText(/entry price/i), '74657')
    await user.type(screen.getByLabelText(/stop-loss price/i), '75998.9')
    await user.type(screen.getByLabelText(/seed capital/i), '833989')
    await user.type(screen.getByLabelText(/risk amount/i), '16680')
    await user.click(screen.getByRole('button', { name: /calculate/i }))

    await waitFor(() => {
      expect(screen.getByText('SHORT')).toBeInTheDocument()
    })
  })

  it('saves seed capital to localStorage on submit', async () => {
    const user = userEvent.setup()
    render(<CalculatorForm onResult={vi.fn()} />)

    await user.type(screen.getByLabelText(/entry price/i), '74657')
    await user.type(screen.getByLabelText(/stop-loss price/i), '75998.9')
    await user.type(screen.getByLabelText(/seed capital/i), '833989')
    await user.type(screen.getByLabelText(/risk amount/i), '16680')
    await user.click(screen.getByRole('button', { name: /calculate/i }))

    await waitFor(() => {
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'entry_calc_seed_capital',
        '833989'
      )
    })
  })

  it('saves risk amount to localStorage on submit', async () => {
    const user = userEvent.setup()
    render(<CalculatorForm onResult={vi.fn()} />)

    await user.type(screen.getByLabelText(/entry price/i), '74657')
    await user.type(screen.getByLabelText(/stop-loss price/i), '75998.9')
    await user.type(screen.getByLabelText(/seed capital/i), '833989')
    await user.type(screen.getByLabelText(/risk amount/i), '16680')
    await user.click(screen.getByRole('button', { name: /calculate/i }))

    await waitFor(() => {
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'entry_calc_risk_amount',
        '16680'
      )
    })
  })

  it('loads seed capital from localStorage on mount', () => {
    localStorageMock.getItem.mockReturnValueOnce('500000')
    render(<CalculatorForm onResult={vi.fn()} />)

    const input = screen.getByLabelText(/seed capital/i) as HTMLInputElement
    expect(input.value).toBe('500000')
  })

  it('loads risk amount from localStorage on mount', () => {
    localStorageMock.getItem
      .mockReturnValueOnce(null)    // seed capital key → no saved value
      .mockReturnValueOnce('5000') // risk amount key
    render(<CalculatorForm onResult={vi.fn()} />)

    const input = screen.getByLabelText(/risk amount/i) as HTMLInputElement
    expect(input.value).toBe('5000')
  })
})
