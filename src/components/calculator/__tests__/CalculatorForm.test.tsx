import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CalculatorForm } from '../CalculatorForm'
import * as settingsModule from '@/lib/settings'

const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((_key: string): string | null => store[_key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    clear: () => { store = {} },
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock })

function mockRiskMode(mode: 'percent' | 'fixed') {
  vi.spyOn(settingsModule, 'loadSettings').mockReturnValue({ riskMode: mode })
}

async function fillBase(user: ReturnType<typeof userEvent.setup>, seed: string) {
  await user.type(screen.getByLabelText(/entry price/i), '74657')
  await user.type(screen.getByLabelText(/stop-loss price/i), '75998.9')
  await user.clear(screen.getByLabelText(/seed capital/i))
  await user.type(screen.getByLabelText(/seed capital/i), seed)
}

describe('CalculatorForm', () => {
  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  describe('percent mode (default)', () => {
    beforeEach(() => mockRiskMode('percent'))

    it('renders risk ratio (%) field', () => {
      render(<CalculatorForm onResult={vi.fn()} />)
      expect(screen.getByLabelText(/risk ratio/i)).toBeInTheDocument()
      expect(screen.queryByLabelText(/^risk amount$/i)).not.toBeInTheDocument()
    })

    it('renders all base input fields', () => {
      render(<CalculatorForm onResult={vi.fn()} />)
      expect(screen.getByLabelText(/entry price/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/stop-loss price/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/seed capital/i)).toBeInTheDocument()
    })

    it('shows derived risk amount hint', async () => {
      const user = userEvent.setup()
      render(<CalculatorForm onResult={vi.fn()} />)

      await user.clear(screen.getByLabelText(/seed capital/i))
      await user.type(screen.getByLabelText(/seed capital/i), '100000')
      await user.clear(screen.getByLabelText(/risk ratio/i))
      await user.type(screen.getByLabelText(/risk ratio/i), '2')

      await waitFor(() => {
        expect(screen.getByText(/risk amount:/i)).toBeInTheDocument()
        expect(screen.getByText(/2,000/)).toBeInTheDocument()
      })
    })

    it('calls onResult with riskAmount = seed * pct / 100', async () => {
      const onResult = vi.fn()
      const user = userEvent.setup()
      render(<CalculatorForm onResult={onResult} />)

      await fillBase(user, '833989')
      await user.clear(screen.getByLabelText(/risk ratio/i))
      await user.type(screen.getByLabelText(/risk ratio/i), '2')
      await user.click(screen.getByRole('button', { name: /calculate/i }))

      await waitFor(() => {
        expect(onResult).toHaveBeenCalledTimes(1)
        const result = onResult.mock.calls[0][0]
        expect(result.riskAmount).toBeCloseTo(833989 * 0.02, 0)
      })
    })

    it('displays direction badge', async () => {
      const user = userEvent.setup()
      render(<CalculatorForm onResult={vi.fn()} />)

      await fillBase(user, '833989')
      await user.click(screen.getByRole('button', { name: /calculate/i }))

      await waitFor(() => {
        expect(screen.getByText('SHORT')).toBeInTheDocument()
      })
    })

    it('saves seed capital and risk pct to localStorage', async () => {
      const user = userEvent.setup()
      render(<CalculatorForm onResult={vi.fn()} />)

      await fillBase(user, '833989')
      await user.clear(screen.getByLabelText(/risk ratio/i))
      await user.type(screen.getByLabelText(/risk ratio/i), '3')
      await user.click(screen.getByRole('button', { name: /calculate/i }))

      await waitFor(() => {
        expect(localStorageMock.setItem).toHaveBeenCalledWith('entry_calc_seed_capital', '833989')
        expect(localStorageMock.setItem).toHaveBeenCalledWith('entry_calc_risk_pct', '3')
      })
    })

    it('loads risk pct from localStorage on mount', () => {
      localStorageMock.getItem
        .mockReturnValueOnce(null)  // seed
        .mockReturnValueOnce('5')  // risk pct
      render(<CalculatorForm onResult={vi.fn()} />)

      const input = screen.getByLabelText(/risk ratio/i) as HTMLInputElement
      expect(input.value).toBe('5')
    })

    it('shows validation error when entry equals stop-loss', async () => {
      const user = userEvent.setup()
      render(<CalculatorForm onResult={vi.fn()} />)

      await user.type(screen.getByLabelText(/entry price/i), '50000')
      await user.type(screen.getByLabelText(/stop-loss price/i), '50000')
      await user.type(screen.getByLabelText(/seed capital/i), '100000')
      await user.click(screen.getByRole('button', { name: /calculate/i }))

      await waitFor(() => {
        expect(screen.getByText(/must differ/i)).toBeInTheDocument()
      })
    })
  })

  describe('fixed mode', () => {
    beforeEach(() => mockRiskMode('fixed'))

    it('renders risk amount field (not percent)', () => {
      render(<CalculatorForm onResult={vi.fn()} />)
      expect(screen.getByLabelText(/^risk amount$/i)).toBeInTheDocument()
      expect(screen.queryByLabelText(/risk ratio/i)).not.toBeInTheDocument()
    })

    it('calls onResult with exact riskAmount entered', async () => {
      const onResult = vi.fn()
      const user = userEvent.setup()
      render(<CalculatorForm onResult={onResult} />)

      await fillBase(user, '833989')
      await user.type(screen.getByLabelText(/^risk amount$/i), '20000')
      await user.click(screen.getByRole('button', { name: /calculate/i }))

      await waitFor(() => {
        expect(onResult).toHaveBeenCalledTimes(1)
        const result = onResult.mock.calls[0][0]
        expect(result.riskAmount).toBe(20000)
      })
    })

    it('saves seed capital and risk fixed to localStorage', async () => {
      const user = userEvent.setup()
      render(<CalculatorForm onResult={vi.fn()} />)

      await fillBase(user, '833989')
      await user.type(screen.getByLabelText(/^risk amount$/i), '20000')
      await user.click(screen.getByRole('button', { name: /calculate/i }))

      await waitFor(() => {
        expect(localStorageMock.setItem).toHaveBeenCalledWith('entry_calc_seed_capital', '833989')
        expect(localStorageMock.setItem).toHaveBeenCalledWith('entry_calc_risk_fixed', '20000')
      })
    })

    it('loads risk fixed from localStorage on mount', () => {
      localStorageMock.getItem
        .mockReturnValueOnce(null)     // seed
        .mockReturnValueOnce(null)     // risk pct
        .mockReturnValueOnce('15000') // risk fixed
      render(<CalculatorForm onResult={vi.fn()} />)

      const input = screen.getByLabelText(/^risk amount$/i) as HTMLInputElement
      expect(input.value).toBe('15000')
    })
  })
})
