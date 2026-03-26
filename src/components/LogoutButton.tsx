'use client'

import { logout } from '@/app/(auth)/login/actions'

export function LogoutButton() {
  return (
    <button
      className="btn btn-outline-secondary btn-sm w-100"
      onClick={() => logout()}
    >
      Log out
    </button>
  )
}
