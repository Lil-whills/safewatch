import { seedActivity, seedAnnouncements, seedOfficers, seedReports } from '../data/seed'
import { STORAGE_KEY } from '../constants'
import type { ActivityLog, Announcement, AppData, CrimeReport, ReportStatus } from '../types'

const initialData: AppData = {
  reports: seedReports,
  officers: seedOfficers,
  announcements: seedAnnouncements,
  activity: seedActivity,
}

let snapshot: AppData | null = null
const listeners = new Set<() => void>()
let storageListenerRegistered = false

function readData(): AppData {
  if (typeof window === 'undefined') return initialData
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData))
    return initialData
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (parsed && typeof parsed === 'object'
      && 'reports' in parsed && Array.isArray(parsed.reports)
      && 'officers' in parsed && Array.isArray(parsed.officers)
      && 'announcements' in parsed && Array.isArray(parsed.announcements)
      && 'activity' in parsed && Array.isArray(parsed.activity)) {
      return parsed as AppData
    }
  } catch (error) {
    console.error('SafeWatch demo data is invalid and has been reinitialized.', error)
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData))
  return initialData
}

export function getAppData(): AppData {
  snapshot ??= readData()
  return snapshot
}

export function subscribeAppData(listener: () => void): () => void {
  listeners.add(listener)
  if (!storageListenerRegistered && typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY) return
      snapshot = null
      listeners.forEach((currentListener) => currentListener())
    })
    storageListenerRegistered = true
  }
  return () => listeners.delete(listener)
}

function commit(next: AppData): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  snapshot = next
  listeners.forEach((listener) => listener())
}

export function resetAppData(): void {
  commit({
    reports: [...seedReports],
    officers: [...seedOfficers],
    announcements: [...seedAnnouncements],
    activity: [...seedActivity],
  })
}

export function createActivity(action: string, description: string): ActivityLog {
  return { id: crypto.randomUUID(), action, description, performedBy: 'Demo Administrator', timestamp: new Date().toISOString() }
}

export function logActivity(action: string, description: string): void {
  const data = getAppData()
  commit({ ...data, activity: [createActivity(action, description), ...data.activity].slice(0, 200) })
}

export function addReport(report: CrimeReport): void {
  const data = getAppData()
  commit({ ...data, reports: [report, ...data.reports] })
}

export function updateReport(id: string, update: (report: CrimeReport) => CrimeReport, activity?: { action: string; description: string }): void {
  const data = getAppData()
  const current = data.reports.find((report) => report.id === id)
  if (!current) throw new Error('Report not found.')
  const reports = data.reports.map((report) => report.id === id ? update(report) : report)
  const activityLog = activity ? [createActivity(activity.action, activity.description), ...data.activity] : data.activity
  commit({ ...data, reports, activity: activityLog })
}

export function changeReportStatus(id: string, status: ReportStatus): void {
  const report = getAppData().reports.find((item) => item.id === id)
  if (!report || report.status === status) return
  const timestamp = new Date().toISOString()
  updateReport(id, (current) => ({
    ...current,
    status,
    updatedAt: timestamp,
    statusHistory: [{ id: crypto.randomUUID(), previousStatus: current.status, newStatus: status, changedBy: 'Demo Administrator', timestamp }, ...current.statusHistory],
  }), { action: 'Status updated', description: `${report.referenceNumber} changed from ${report.status} to ${status}.` })
}

export function saveAnnouncement(announcement: Announcement): void {
  const data = getAppData()
  const existing = data.announcements.find((item) => item.id === announcement.id)
  const exists = Boolean(existing)
  const announcements = exists
    ? data.announcements.map((item) => item.id === announcement.id ? announcement : item)
    : [announcement, ...data.announcements]
  const entries = [createActivity(exists ? 'Announcement edited' : 'Announcement created', announcement.title)]
  if (announcement.status === 'Published' && existing?.status !== 'Published') {
    entries.unshift(createActivity('Announcement published', announcement.title))
  }
  commit({ ...data, announcements, activity: [...entries, ...data.activity] })
}

export function deleteAnnouncement(id: string): void {
  const data = getAppData()
  const announcement = data.announcements.find((item) => item.id === id)
  if (!announcement) return
  commit({
    ...data,
    announcements: data.announcements.filter((item) => item.id !== id),
    activity: [createActivity('Announcement deleted', announcement.title), ...data.activity],
  })
}
