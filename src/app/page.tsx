import { redirect } from 'next/navigation'
import { isAdminSession } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'

export default async function Home() {
  const adminSession = await isAdminSession()
  if (adminSession) redirect('/calculator')

  const supabase = await createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect('/calculator')

  redirect('/login')
}
