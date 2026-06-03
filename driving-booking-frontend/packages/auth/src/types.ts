import type { PermissionCode, UserRole } from '@driving-booking/constants'

export type AppUser = {
  id: string
  name: string
  role: UserRole
  permissions?: PermissionCode[]
}

export type RouteGuardRule = {
  roles?: UserRole[]
  requiredAll?: PermissionCode[]
  requiredAny?: PermissionCode[]
}
