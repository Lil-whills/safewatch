import type { ActivityLog, Announcement, CrimeReport, Officer, ReportStatus, Severity } from '../types'

const now = new Date()
const isoDaysAgo = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString()

const samples = [
  ['Theft and Burglary', 'Unusual entry reported near residential lane', 'Greater Accra', 'Accra', 'Osu', 'Medium'],
  ['Suspicious Activities', 'Repeated after-hours activity by storefront', 'Ashanti', 'Kumasi', 'Adum', 'Low'],
  ['Fraud and Scams', 'Residents received a suspicious payment message', 'Central', 'Cape Coast', 'Pedu', 'High'],
  ['Vandalism', 'Damage noticed at community notice board', 'Western', 'Takoradi', 'Market Circle', 'Low'],
  ['Robbery', 'Possible snatching reported near transit stop', 'Greater Accra', 'Accra', 'Madina', 'Critical'],
  ['Cybercrime', 'Attempted account takeover targeting local group', 'Northern', 'Tamale', 'Lamashegu', 'Medium'],
  ['Drug-Related Activity', 'Concern about activity near public space', 'Ashanti', 'Kumasi', 'Asokwa', 'High'],
  ['Assault and Physical Violence', 'Altercation reported outside a venue', 'Central', 'Cape Coast', 'Abura', 'High'],
  ['Theft and Burglary', 'Missing equipment from shared compound', 'Bono', 'Sunyani', 'New Town', 'Medium'],
  ['Domestic Violence', 'Request for a confidential welfare check', 'Greater Accra', 'Accra', 'Dansoman', 'Critical'],
  ['Suspicious Activities', 'Unfamiliar vehicle seen repeatedly at night', 'Western', 'Takoradi', 'Effia', 'Low'],
  ['Fraud and Scams', 'Fake delivery requests sent to local businesses', 'Ashanti', 'Kumasi', 'Bantama', 'Medium'],
  ['Vandalism', 'Street lighting equipment found damaged', 'Northern', 'Tamale', 'Kukuo', 'Medium'],
  ['Robbery', 'Theft attempt reported on a busy walkway', 'Central', 'Cape Coast', 'Kotokuraba', 'High'],
  ['Cybercrime', 'Impersonation account contacting residents', 'Bono', 'Sunyani', 'Penkwase', 'Low'],
  ['Theft and Burglary', 'Bicycle reported missing from shared parking', 'Greater Accra', 'Accra', 'East Legon', 'Medium'],
  ['Suspicious Activities', 'Possible unauthorized access at vacant property', 'Western', 'Takoradi', 'Anaji', 'High'],
  ['Fraud and Scams', 'Unverified investment offer circulated in group', 'Northern', 'Tamale', 'Central Market', 'Medium'],
  ['Assault and Physical Violence', 'Disturbance reported near community field', 'Ashanti', 'Kumasi', 'Kwadaso', 'High'],
  ['Theft and Burglary', 'Tools missing from a construction site', 'Bono', 'Sunyani', 'Fiapre', 'Low'],
  ['Drug-Related Activity', 'Concern reported near school route', 'Greater Accra', 'Accra', 'Teshie', 'High'],
  ['Other', 'Unattended property found at public transport stop', 'Central', 'Cape Coast', 'Mankessim', 'Low'],
] as const

const states: ReportStatus[] = ['Submitted', 'Under Review', 'Investigating', 'Resolved', 'Dismissed']
export const seedReports: CrimeReport[] = samples.map((row, index) => {
  const [category, title, region, district, community, severity] = row
  const submittedAt = isoDaysAgo((index * 3) % 31)
  const status = states[index % states.length]
  const statusHistory = states.slice(0, index % states.length + 1).map((historyStatus, step) => ({
    id: `history-${index + 1}-${step + 1}`,
    previousStatus: step ? states[step - 1] : null,
    newStatus: historyStatus,
    changedBy: step ? 'Demo Administrator' : 'System',
    timestamp: new Date(new Date(submittedAt).getTime() + step * 3_600_000).toISOString(),
  })).reverse()
  return {
    id: `seed-report-${index + 1}`,
    referenceNumber: `SW-2026-${(100000 + index * 7919).toString(36).padStart(6, '0').toUpperCase()}`,
    title,
    description: `Illustrative community report for demonstration purposes. The reporter observed an incident in the area and shared this information for authorized review. No personal identifying information is included in this prototype record.`,
    category: category as CrimeReport['category'],
    severity: severity as Severity,
    status,
    location: { region, district, community, landmark: index % 2 ? 'Near the community centre' : '' },
    incidentDate: submittedAt.slice(0, 10),
    incidentTime: `${String(8 + (index % 12)).padStart(2, '0')}:30`,
    attachments: [],
    submittedAt,
    updatedAt: statusHistory[0].timestamp,
    assignedOfficerId: index % 4 === 0 ? `officer-${(index % 5) + 1}` : null,
    internalNotes: [],
    followUpActions: [],
    statusHistory,
  }
})

export const seedOfficers: Officer[] = [
  { id: 'officer-1', name: 'Ama Mensah', badgeNumber: 'DEMO-104', rank: 'Inspector', department: 'Community Safety', availability: 'On duty' },
  { id: 'officer-2', name: 'Kojo Asare', badgeNumber: 'DEMO-218', rank: 'Sergeant', department: 'Public Protection', availability: 'Available' },
  { id: 'officer-3', name: 'Esi Owusu', badgeNumber: 'DEMO-327', rank: 'Inspector', department: 'Community Safety', availability: 'On duty' },
  { id: 'officer-4', name: 'Kwaku Boateng', badgeNumber: 'DEMO-416', rank: 'Constable', department: 'Public Protection', availability: 'Available' },
  { id: 'officer-5', name: 'Abena Ofori', badgeNumber: 'DEMO-509', rank: 'Sergeant', department: 'Community Safety', availability: 'Unavailable' },
]

export const seedAnnouncements: Announcement[] = [
  ['Keep belongings secure in busy areas', 'Stay aware of personal belongings in crowded markets and transit areas. Keep bags closed and valuables out of sight.', 'Crime Prevention', 'Greater Accra'],
  ['Community safety forum this week', 'Residents are invited to a local safety awareness session. This fictional notice is provided as prototype content.', 'Community Awareness', 'Ashanti'],
  ['Recognize suspicious payment requests', 'Pause before sending money in response to unexpected messages. Verify requests through a trusted channel.', 'Public Advisory', 'All regions'],
  ['Home security checklist', 'Check door and window locks, coordinate with trusted neighbours, and report broken street lighting through appropriate local channels.', 'Crime Prevention', 'Central'],
  ['Online account protection', 'Use unique passwords, enable multi-factor authentication, and avoid sharing verification codes.', 'Community Awareness', 'All regions'],
  ['Roadside awareness reminder', 'Use well-lit routes when possible and remain attentive around busy transport stops.', 'Safety Alert', 'Western'],
  ['Protect older community members from scams', 'Discuss common impersonation tactics with family members and verify urgent requests before acting.', 'Public Advisory', 'Northern'],
  ['Welcome to SafeWatch demonstration', 'Explore the prototype to learn about anonymous reporting workflows. The records shown here are illustrative only.', 'General Announcement', 'All regions'],
].map((item, index) => ({
  id: `announcement-${index + 1}`,
  title: item[0],
  description: item[1],
  category: item[2] as Announcement['category'],
  region: item[3],
  status: 'Published',
  publishedAt: isoDaysAgo(index * 2),
  createdAt: isoDaysAgo(index * 2),
}))

export const seedActivity: ActivityLog[] = Array.from({ length: 10 }, (_, index) => ({
  id: `activity-${index + 1}`,
  action: ['Report received', 'Initial review', 'Status updated', 'Officer assigned', 'Public notice published'][index % 5],
  description: `Illustrative administrative activity record ${index + 1}.`,
  performedBy: 'Demo Administrator',
  timestamp: isoDaysAgo(index),
}))

