import { cookies } from 'next/headers'

export const ADMIN_EMAIL = 'admin@admin.com'
export const ADMIN_SESSION_COOKIE = 'admin_session'

export async function isAdminSession(): Promise<boolean> {
  const cookieStore = await cookies()
  return cookieStore.get(ADMIN_SESSION_COOKIE)?.value === 'true'
}
