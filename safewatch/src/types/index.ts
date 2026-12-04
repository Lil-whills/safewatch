export type Severity = 'Low' | 'Medium' | 'High' | 'Critical'
export type ReportStatus = 'Submitted' | 'Under Review' | 'Investigating' | 'Resolved' | 'Dismissed'
export type AnnouncementStatus = 'Published' | 'Draft'
export type AnnouncementCategory = 'Public Advisory' | 'Crime Prevention' | 'Community Awareness' | 'Safety Alert' | 'General Announcement'
export type IncidentCategory =
  | 'Theft and Burglary' | 'Robbery' | 'Drug-Related Activity' | 'Domestic Violence'
  | 'Assault and Physical Violence' | 'Fraud and Scams' | 'Cybercrime' | 'Vandalism'
  | 'Human Trafficking' | 'Suspicious Activities' | 'Other'

export interface Location {
  region: string
  district: string
  community: string
  landmark?: string
}

export interface EvidenceAttachment {
  id: string
  name: string
  dataUrl: string
}

export interface InvestigationNote {
  id: string
  content: string
  author: string
  createdAt: string
}

export interface StatusHistoryEntry {
  id: string
  previousStatus: ReportStatus | null
  newStatus: ReportStatus
  changedBy: string
  timestamp: string
}

export interface FollowUpAction {
  id: string
  content: string
  author: string
  createdAt: string
}

export interface CrimeReport {
  id: string
  referenceNumber: string
  title: string
  description: string
  category: IncidentCategory
  severity: Severity
  status: ReportStatus
  location: Location
  incidentDate: string
  incidentTime: string
  attachments: EvidenceAttachment[]
  submittedAt: string
  updatedAt: string
  assignedOfficerId: string | null
  internalNotes: InvestigationNote[]
  followUpActions: FollowUpAction[]
  statusHistory: StatusHistoryEntry[]
}

export interface Officer {
  id: string
  name: string
  badgeNumber: string
  rank: string
  department: string
  availability: 'Available' | 'On duty' | 'Unavailable'
}

export interface Announcement {
  id: string
  title: string
  description: string
  category: AnnouncementCategory
  region: string
  status: AnnouncementStatus
  publishedAt: string | null
  createdAt: string
}

export interface ActivityLog {
  id: string
  action: string
  description: string
  performedBy: string
  timestamp: string
}

export interface AppData {
  reports: CrimeReport[]
  officers: Officer[]
  announcements: Announcement[]
  activity: ActivityLog[]
}

export interface ReportDraft {
  title: string
  description: string
  category: IncidentCategory | ''
  severity: Severity | ''
  location: Location
  incidentDate: string
  incidentTime: string
  attachments: EvidenceAttachment[]
}
