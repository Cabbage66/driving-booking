import {
  ROLE_DEFAULT_PERMISSIONS,
  type PermissionCode,
  type UserRole,
} from '@driving-booking/constants'
import type { AppUser, RouteGuardRule } from './types'

const hasAll = (source: PermissionCode[], target: PermissionCode[]): boolean =>
  target.every((item) => source.includes(item))

const hasAny = (source: PermissionCode[], target: PermissionCode[]): boolean =>
  target.some((item) => source.includes(item))

export const resolvePermissions = (user: AppUser | null): PermissionCode[] => {
  if (!user) {
    return []
  }

  if (user.permissions && user.permissions.length > 0) {
    return user.permissions
  }

  return ROLE_DEFAULT_PERMISSIONS[user.role]
}

export const hasPermission = (
  user: AppUser | null,
  permission: PermissionCode,
): boolean => resolvePermissions(user).includes(permission)

export const hasRole = (user: AppUser | null, role: UserRole): boolean =>
  user?.role === role

export const canAccessRoute = (
  user: AppUser | null,
  rule?: RouteGuardRule,
): boolean => {
  if (!rule) {
    return true
  }

  if (!user) {
    return false
  }

  if (rule.roles && !rule.roles.includes(user.role)) {
    return false
  }

  const permissions = resolvePermissions(user)

  if (rule.requiredAll && !hasAll(permissions, rule.requiredAll)) {
    return false
  }

  if (rule.requiredAny && !hasAny(permissions, rule.requiredAny)) {
    return false
  }

  return true
}
