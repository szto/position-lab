import { describe, it, expect, vi, beforeEach } from 'vitest'
import { login } from '../actions'

const mockSignInWithPassword = vi.fn()

vi.mock('@/lib/supabase/server', () => ({
  createServerClient: vi.fn().mockResolvedValue({
    auth: {
      signInWithPassword: (...args: unknown[]) => mockSignInWithPassword(...args),
    },
  }),
}))

vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`)
  }),
}))

describe('login action', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns error for invalid email', async () => {
    const result = await login({ email: 'bad', password: 'password123' })

    expect(result).toEqual({
      success: false,
      error: expect.stringMatching(/invalid email/i),
    })
    expect(mockSignInWithPassword).not.toHaveBeenCalled()
  })

  it('returns error for empty password', async () => {
    const result = await login({ email: 'test@example.com', password: '' })

    expect(result).toEqual({
      success: false,
      error: expect.stringMatching(/password/i),
    })
    expect(mockSignInWithPassword).not.toHaveBeenCalled()
  })

  it('calls supabase signInWithPassword with valid credentials', async () => {
    mockSignInWithPassword.mockResolvedValue({ data: { user: {} }, error: null })

    try {
      await login({ email: 'test@example.com', password: 'password123' })
    } catch {
      // redirect throws
    }

    expect(mockSignInWithPassword).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
    })
  })

  it('returns error when supabase auth fails', async () => {
    mockSignInWithPassword.mockResolvedValue({
      data: { user: null },
      error: { message: 'Invalid login credentials' },
    })

    const result = await login({ email: 'test@example.com', password: 'password123' })

    expect(result).toEqual({
      success: false,
      error: 'Invalid login credentials',
    })
  })

  it('redirects to dashboard on successful login', async () => {
    mockSignInWithPassword.mockResolvedValue({ data: { user: {} }, error: null })

    await expect(
      login({ email: 'test@example.com', password: 'password123' })
    ).rejects.toThrow('NEXT_REDIRECT:/')
  })
})
