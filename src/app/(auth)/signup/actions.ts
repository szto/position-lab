'use server'

import { signupSchema, type SignupFormData, type SignupResult } from '@/lib/schemas/signup'
import { createServerClient } from '@/lib/supabase/server'

export async function signup(data: SignupFormData): Promise<SignupResult> {
  const parsed = signupSchema.safeParse(data)
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]
    return { success: false, error: firstError.message }
  }

  const supabase = await createServerClient()
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, message: 'Check your email to confirm your account' }
}
