import { logActivity } from './storage'

export const ADMIN_KEY = 'safewatch-admin-session'

export function isAdminAuthenticated(): boolean {
  return localStorage.getItem(ADMIN_KEY) === 'demo-authenticated'
}

export function authenticateAdmin(email: string, password: string): boolean {
  if (email !== 'admin@safewatch.demo' || password !== 'SafeWatch@2026') return false
  localStorage.setItem(ADMIN_KEY, 'demo-authenticated')
  logActivity('Login', 'Demo Administrator signed in.')
  return true
}
