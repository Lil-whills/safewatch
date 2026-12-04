import type { IncidentCategory, ReportStatus, Severity } from '../types'

export const INCIDENT_CATEGORIES: IncidentCategory[] = [
  'Theft and Burglary', 'Robbery', 'Drug-Related Activity', 'Domestic Violence',
  'Assault and Physical Violence', 'Fraud and Scams', 'Cybercrime', 'Vandalism',
  'Human Trafficking', 'Suspicious Activities', 'Other',
]

export const SEVERITIES: Severity[] = ['Low', 'Medium', 'High', 'Critical']
export const REPORT_STATUSES: ReportStatus[] = ['Submitted', 'Under Review', 'Investigating', 'Resolved', 'Dismissed']
export const REGIONS = ['Greater Accra', 'Ashanti', 'Central', 'Western', 'Northern', 'Bono']
export const STORAGE_KEY = 'safewatch-demo-v1'
export const ADMIN_EMAIL = 'admin@safewatch.demo'
export const ADMIN_PASSWORD = 'SafeWatch@2026'
export const ADMIN_NAME = 'Demo Administrator'
export const DISCLAIMER = 'SafeWatch is a demonstration platform. It is not an official police reporting channel or emergency response service. For immediate danger, contact the appropriate emergency services.'
