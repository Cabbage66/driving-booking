import type { ReactNode } from 'react'
import type { AppUser, RouteGuardRule } from './types'
import { canAccessRoute } from './rbac'

type AccessGateProps = {
  user: AppUser | null
  rule?: RouteGuardRule
  fallback?: ReactNode
  children: ReactNode
}

export function AccessGate({
  user,
  rule,
  fallback = null,
  children,
}: AccessGateProps) {
  if (!canAccessRoute(user, rule)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
