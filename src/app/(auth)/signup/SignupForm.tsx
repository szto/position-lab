'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signupSchema, type SignupFormData, type SignupResult } from '@/lib/schemas/signup'

type SignupFormProps = {
  action?: (data: SignupFormData) => Promise<SignupResult>
}

export function SignupForm({ action }: SignupFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors({})
    setServerError('')
    setSuccessMessage('')

    const formData = new FormData(e.currentTarget)
    const raw = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      confirmPassword: formData.get('confirmPassword') as string,
    }

    const result = signupSchema.safeParse(raw)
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
      if (response.success) {
        setSuccessMessage(response.message)
      } else {
        setServerError(response.error)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (successMessage) {
    return (
      <div className="alert alert-success" role="alert">
        {successMessage}
      </div>
    )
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
          autoComplete="new-password"
        />
        {errors.password && (
          <div className="invalid-feedback">{errors.password}</div>
        )}
      </div>

      <div className="mb-3">
        <label htmlFor="confirmPassword" className="form-label">
          Confirm password
        </label>
        <input
          type="password"
          id="confirmPassword"
          name="confirmPassword"
          className={`form-control${errors.confirmPassword ? ' is-invalid' : ''}`}
          autoComplete="new-password"
        />
        {errors.confirmPassword && (
          <div className="invalid-feedback">{errors.confirmPassword}</div>
        )}
      </div>

      <button
        type="submit"
        className="btn btn-primary w-100 mb-3"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Signing up...' : 'Sign up'}
      </button>

      <p className="text-center text-secondary">
        Already have an account?{' '}
        <Link href="/login">Log in</Link>
      </p>
    </form>
  )
}
