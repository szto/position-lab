'use client'

import { logout } from '@/app/(auth)/login/actions'

type LogoutButtonProps = {
  size?: 'sm' | 'default'
}

export function LogoutButton({ size = 'default' }: LogoutButtonProps) {
  return (
    <button
      className={`btn btn-outline-secondary${size === 'sm' ? ' btn-sm' : ' btn-sm w-100'}`}
      onClick={() => logout()}
    >
      Log out
    </button>
  )
}
