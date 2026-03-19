import { describe, it, expect, vi, beforeEach } from 'vitest'
import { signup } from '../actions'

const mockSignUp = vi.fn()

vi.mock('@/lib/supabase/server', () => ({
  createServerClient: vi.fn().mockResolvedValue({
    auth: {
      signUp: (...args: unknown[]) => mockSignUp(...args),
    },
  }),
}))

describe('signup action', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns error for invalid email', async () => {
    const result = await signup({
      email: 'bad',
      password: 'password123',
      confirmPassword: 'password123',
    })

    expect(result).toEqual({
      success: false,
      error: expect.stringMatching(/invalid email/i),
    })
    expect(mockSignUp).not.toHaveBeenCalled()
  })

  it('returns error for empty password', async () => {
    const result = await signup({
      email: 'test@example.com',
      password: '',
      confirmPassword: '',
    })

    expect(result).toEqual({
      success: false,
      error: expect.stringMatching(/password/i),
    })
    expect(mockSignUp).not.toHaveBeenCalled()
  })

  it('returns error when passwords do not match', async () => {
    const result = await signup({
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'different456',
    })

    expect(result).toEqual({
      success: false,
      error: expect.stringMatching(/passwords do not match/i),
    })
    expect(mockSignUp).not.toHaveBeenCalled()
  })

  it('calls supabase signUp with valid credentials', async () => {
    mockSignUp.mockResolvedValue({
      data: { user: { id: '123' } },
      error: null,
    })

    await signup({
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    })

    expect(mockSignUp).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    })
  })

  it('returns error when supabase signUp fails', async () => {
    mockSignUp.mockResolvedValue({
      data: { user: null },
      error: { message: 'User already registered' },
    })

    const result = await signup({
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    })

    expect(result).toEqual({
      success: false,
      error: 'User already registered',
    })
  })

  it('returns success message on successful signup', async () => {
    mockSignUp.mockResolvedValue({
      data: { user: { id: '123' } },
      error: null,
    })

    const result = await signup({
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    })

    expect(result).toEqual({
      success: true,
      message: expect.stringMatching(/check your email/i),
    })
  })
})
