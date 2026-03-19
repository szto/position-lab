'use server'

import { redirect } from 'next/navigation'
import { loginSchema, type LoginFormData, type LoginResult } from '@/lib/schemas/login'
import { createServerClient } from '@/lib/supabase/server'

export async function login(data: LoginFormData): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(data)
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]
    return { success: false, error: firstError.message }
  }

  const supabase = await createServerClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  redirect('/')
}
