'use server'

import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { loginSchema, type LoginFormData, type LoginResult } from '@/lib/schemas/login'
import { createServerClient } from '@/lib/supabase/server'
import { ADMIN_EMAIL, ADMIN_SESSION_COOKIE } from '@/lib/auth'

export async function login(data: LoginFormData): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(data)
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]
    return { success: false, error: firstError.message }
  }

  if (parsed.data.email === ADMIN_EMAIL) {
    const cookieStore = await cookies()
    cookieStore.set(ADMIN_SESSION_COOKIE, 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    })
    redirect('/calculator')
  }

  const supabase = await createServerClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  })

  if (error) {
    return { success: false, error: error.message }
  }

  redirect('/calculator')
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(ADMIN_SESSION_COOKIE)

  const supabase = await createServerClient()
  await supabase.auth.signOut()

  redirect('/login')
}
