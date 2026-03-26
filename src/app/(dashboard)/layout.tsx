import Link from 'next/link'
import { redirect } from 'next/navigation'
import { isAdminSession } from '@/lib/auth'
import { createServerClient } from '@/lib/supabase/server'
import { LogoutButton } from '@/components/LogoutButton'

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const adminSession = await isAdminSession()
  if (!adminSession) {
    const supabase = await createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')
  }
  return (
    <div className="d-flex min-vh-100">
      <nav className="bg-body-tertiary border-end p-3 d-flex flex-column min-vh-100" style={{ width: 220 }}>
        <h5 className="mb-3">
          <Link href="/" className="text-decoration-none text-body">
            Position Lab
          </Link>
        </h5>
        <ul className="nav flex-column">
          <li className="nav-item">
            <Link href="/calculator" className="nav-link">
              Calculator
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/settings" className="nav-link">
              Settings
            </Link>
          </li>
        </ul>
        <div className="mt-auto pt-3">
          <LogoutButton />
        </div>
      </nav>
      <main className="flex-grow-1 p-4">{children}</main>
    </div>
  )
}
