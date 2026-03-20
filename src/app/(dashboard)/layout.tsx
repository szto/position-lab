import Link from 'next/link'

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="d-flex min-vh-100">
      <nav className="bg-body-tertiary border-end p-3" style={{ width: 220 }}>
        <h5 className="mb-3">
          <Link href="/" className="text-decoration-none text-body">
            Entry Calculator
          </Link>
        </h5>
        <ul className="nav flex-column">
          <li className="nav-item">
            <Link href="/calculator" className="nav-link">
              Calculator
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/history" className="nav-link text-secondary">
              History
            </Link>
          </li>
          <li className="nav-item">
            <Link href="/settings" className="nav-link text-secondary">
              Settings
            </Link>
          </li>
        </ul>
      </nav>
      <main className="flex-grow-1 p-4">{children}</main>
    </div>
  )
}
