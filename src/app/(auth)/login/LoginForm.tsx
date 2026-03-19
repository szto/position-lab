'use client'

import { useState } from 'react'
import Link from 'next/link'
import { loginSchema, type LoginFormData, type LoginResult } from '@/lib/schemas/login'

type LoginFormProps = {
  action?: (data: LoginFormData) => Promise<LoginResult>
}

export function LoginForm({ action }: LoginFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors({})
    setServerError('')

    const formData = new FormData(e.currentTarget)
    const raw = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
    }

    const result = loginSchema.safeParse(raw)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message
        }
      }
      setErrors(fieldErrors)
      return
    }

    if (!action) return

    setIsSubmitting(true)
    try {
      const response = await action(result.data)
      if (!response.success) {
        setServerError(response.error)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-danger" role="alert">
          {serverError}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="email" className="form-label">
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          className={`form-control${errors.email ? ' is-invalid' : ''}`}
          autoComplete="email"
        />
        {errors.email && (
          <div className="invalid-feedback">{errors.email}</div>
        )}
      </div>

      <div className="mb-3">
        <label htmlFor="password" className="form-label">
          Password
        </label>
        <input
          type="password"
          id="password"
          name="password"
          className={`form-control${errors.password ? ' is-invalid' : ''}`}
          autoComplete="current-password"
        />
        {errors.password && (
          <div className="invalid-feedback">{errors.password}</div>
        )}
      </div>

      <button
        type="submit"
        className="btn btn-primary w-100 mb-3"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Logging in...' : 'Log in'}
      </button>

      <p className="text-center text-secondary">
        Don&apos;t have an account?{' '}
        <Link href="/signup">Sign up</Link>
      </p>
    </form>
  )
}
