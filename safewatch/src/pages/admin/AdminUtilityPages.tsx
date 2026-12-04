import { useMemo, useState, type FormEvent } from 'react'
import { Activity, CalendarDays, FileText, Megaphone, Plus, RotateCcw, Save, Trash2 } from 'lucide-react'
import { format, startOfMonth, subDays, subMonths } from 'date-fns'
import { PageHeading, StatusBadge } from '../../components/common'
import { REGIONS } from '../../constants'
import { useAppData } from '../../hooks/useAppData'
import { deleteAnnouncement, resetAppData, saveAnnouncement } from '../../services/storage'
import type { Announcement, AnnouncementCategory, AnnouncementStatus } from '../../types'

const categories: AnnouncementCategory[] = ['Public Advisory', 'Crime Prevention', 'Community Awareness', 'Safety Alert', 'General Announcement']

export function AnalyticsPage() {
  const { reports } = useAppData()
  const [days, setDays] = useState(30)
  const cutoff = subDays(new Date(), days).getTime()
  const selected = reports.filter((report) => new Date(report.submittedAt).getTime() >= cutoff)
  const categoriesCount = Object.entries(selected.reduce<Record<string, number>>((acc, report) => { acc[report.category] = (acc[report.category] ?? 0) + 1; return acc }, {})).sort((a, b) => b[1] - a[1])
  const regionsCount = Object.entries(selected.reduce<Record<string, number>>((acc, report) => { acc[report.location.region] = (acc[report.location.region] ?? 0) + 1; return acc }, {})).sort((a, b) => b[1] - a[1])
  const severityCount = ['Low', 'Medium', 'High', 'Critical'].map((severity) => [severity, selected.filter((report) => report.severity === severity).length] as const)
  const monthlyCount = Array.from({ length: 6 }, (_, index) => {
    const month = startOfMonth(subMonths(new Date(), 5 - index))
    const key = format(month, 'yyyy-MM')
    return [format(month, 'MMM yyyy'), selected.filter((report) => format(new Date(report.submittedAt), 'yyyy-MM') === key).length] as const
  })
  const resolved = selected.filter((report) => report.status === 'Resolved')
  const avgDays = resolved.length ? Math.round(resolved.reduce((total, report) => total + Math.max(0, (new Date(report.updatedAt).getTime() - new Date(report.submittedAt).getTime()) / 86_400_000), 0) / resolved.length * 10) / 10 : 0
  const resolution = selected.length ? Math.round(resolved.length / selected.length * 100) : 0
  return <div><PageHeading eyebrow="REPORT INSIGHTS" title="Analytics" description="Explore trends calculated from the reports currently stored in this browser." action={<select className="range-select" value={days} onChange={(event) => setDays(Number(event.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option><option value={365}>Last 12 months</option></select>} />
    <div className="stat-grid analytics-stat-grid"><article className="stat-card"><span className="stat-icon blue"><FileText size={18} /></span><span>Reports in period</span><strong>{selected.length}</strong></article><article className="stat-card"><span className="stat-icon green"><Activity size={18} /></span><span>Resolution rate</span><strong>{resolution}%</strong></article><article className="stat-card"><span className="stat-icon purple"><CalendarDays size={18} /></span><span>Avg. time to resolve</span><strong>{avgDays} days</strong><small>Calculated from prototype records</small></article></div>
    <div className="analytics-grid"><article className="panel analytics-panel"><h2>Monthly report trends</h2><p>Submission month · calculated from stored records</p>{monthlyCount.map(([name, count]) => <div className="bar-row" key={name}><span>{name}</span><div><i style={{ width: `${Math.max(3, count / Math.max(1, reports.length) * 100)}%` }} /></div><strong>{count}</strong></div>)}</article>
      <article className="panel analytics-panel"><h2>Reports by category</h2><p>Filtered to selected time range</p>{categoriesCount.map(([name, count]) => <div className="bar-row" key={name}><span>{name}</span><div><i style={{ width: `${Math.max(3, count / Math.max(1, selected.length) * 100)}%` }} /></div><strong>{count}</strong></div>)}{!categoriesCount.length && <p className="muted">No reports in this period.</p>}</article>
      <article className="panel analytics-panel"><h2>Regional distribution</h2><p>Fictional locations in the sample records</p>{regionsCount.map(([name, count]) => <div className="bar-row" key={name}><span>{name}</span><div><i style={{ width: `${Math.max(3, count / Math.max(1, selected.length) * 100)}%` }} /></div><strong>{count}</strong></div>)}{!regionsCount.length && <p className="muted">No reports in this period.</p>}</article>
      <article className="panel analytics-panel"><h2>Severity breakdown</h2><p>Filtered to selected time range</p>{severityCount.map(([name, count]) => <div className="bar-row" key={name}><span>{name}</span><div><i style={{ width: `${Math.max(3, count / Math.max(1, selected.length) * 100)}%` }} /></div><strong>{count}</strong></div>)}</article></div>
    <div className="inline-notice">All report statistics are illustrative and must not be interpreted as real-world crime data.</div>
  </div>
}

const blankAnnouncement = (): Announcement => ({ id: '', title: '', description: '', category: 'Public Advisory', region: 'All regions', status: 'Draft', publishedAt: null, createdAt: new Date().toISOString() })

export function AnnouncementsAdminPage() {
  const { announcements } = useAppData()
  const [draft, setDraft] = useState<Announcement | null>(null)
  const [error, setError] = useState('')
  const sorted = useMemo(() => [...announcements].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [announcements])
  function save(event: FormEvent) {
    event.preventDefault()
    if (!draft?.title.trim() || !draft.description.trim()) { setError('Add a title and description before saving.'); return }
    const publish = draft.status === 'Published'
    saveAnnouncement({ ...draft, id: draft.id || crypto.randomUUID(), publishedAt: publish ? draft.publishedAt ?? new Date().toISOString() : null })
    setDraft(null)
    setError('')
  }
  return <div><PageHeading eyebrow="PUBLIC INFORMATION" title="Announcements" description="Create and publish safety notices shown on the public updates page." action={<button className="button button-primary" onClick={() => setDraft(blankAnnouncement())}><Plus size={16} />New announcement</button>} />
    {draft && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDraft(null) }}><form className="announcement-editor panel" onSubmit={save}><div className="panel-heading"><div><h2>{draft.id ? 'Edit announcement' : 'Create announcement'}</h2><p>Published notices become visible on the public page.</p></div><button className="icon-button" type="button" onClick={() => setDraft(null)}>×</button></div><label className="field">Title<input maxLength={120} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label><label className="field">Description<textarea rows={4} maxLength={1200} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label><div className="field-grid"><label className="field">Category<select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as AnnouncementCategory })}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field">Region<select value={draft.region} onChange={(e) => setDraft({ ...draft, region: e.target.value })}><option>All regions</option>{REGIONS.map((item) => <option key={item}>{item}</option>)}</select></label></div><label className="field">Publication state<select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as AnnouncementStatus })}><option>Draft</option><option>Published</option></select></label>{error && <p className="form-error">{error}</p>}<div className="wizard-actions"><button type="button" className="button button-ghost" onClick={() => setDraft(null)}>Cancel</button><button className="button button-primary"><Save size={16} />Save announcement</button></div></form></div>}
    <div className="announcement-admin-list">{sorted.map((item) => <article className="panel announcement-admin-row" key={item.id}><div className="announcement-row-icon"><Megaphone size={18} /></div><div className="announcement-row-content"><div><span className="tag">{item.category}</span> <StatusBadge>{item.status}</StatusBadge></div><h2>{item.title}</h2><p>{item.description}</p><small>{item.region} · {item.publishedAt ? `Published ${format(new Date(item.publishedAt), 'MMM d, yyyy')}` : 'Draft'}</small></div><div className="row-actions"><button className="button button-secondary" onClick={() => setDraft(item)}>Edit</button><button className="icon-button danger-icon" aria-label={`Delete ${item.title}`} onClick={() => { if (window.confirm(`Delete "${item.title}"?`)) deleteAnnouncement(item.id) }}><Trash2 size={17} /></button></div></article>)}{!sorted.length && <div className="empty-state"><Megaphone /><h3>No announcements yet</h3><p>Create a notice to share with the community.</p></div>}</div>
  </div>
}

export function ActivityPage() {
  const { activity } = useAppData()
  return <div><PageHeading eyebrow="AUDIT TRAIL" title="Administrative activity" description="A local record of significant actions taken in this demonstration workspace." /><article className="panel activity-full-list">{activity.map((item) => <div className="activity-row" key={item.id}><span className="activity-mark"><Activity size={15} /></span><div><strong>{item.action}</strong><p>{item.description}</p><small>{item.performedBy} · {format(new Date(item.timestamp), 'MMMM d, yyyy · h:mm a')}</small></div></div>)}{!activity.length && <div className="empty-state"><h3>No activity yet</h3></div>}</article></div>
}

export function SettingsPage() {
  const { officers, reports, announcements } = useAppData()
  function reset() {
    if (!window.confirm('Reset all reports, announcements, and activity to the original demonstration records? This cannot be undone.')) return
    resetAppData()
  }
  return <div><PageHeading eyebrow="WORKSPACE CONFIGURATION" title="Settings" description="Prototype workspace details and data management." /><div className="settings-grid"><article className="panel settings-panel"><h2>Administrator profile</h2><div className="settings-person"><span className="avatar large-avatar">DA</span><div><strong>Demo Administrator</strong><small>admin@safewatch.demo</small></div></div><div className="inline-notice">This simulated account is not a production authentication system.</div></article><article className="panel settings-panel"><h2>Platform information</h2><div className="settings-kv"><span>Environment</span><strong>Frontend demo</strong></div><div className="settings-kv"><span>Storage</span><strong>This browser's localStorage</strong></div><div className="settings-kv"><span>Admin authentication</span><strong>Simulated</strong></div></article><article className="panel settings-panel"><h2>Fictional officer records</h2><p className="muted">These demo officer records are not real personnel.</p>{officers.map((officer) => <div className="officer-row" key={officer.id}><span className="avatar">{officer.name.split(' ').map((part) => part[0]).join('')}</span><div><strong>{officer.name}</strong><small>{officer.rank} · {officer.badgeNumber}</small></div><StatusBadge>{officer.availability}</StatusBadge></div>)}</article><article className="panel settings-panel reset-panel"><h2>Demonstration data</h2><p>Reset reports, announcements, and activity logs to the original seeded records. This removes any local changes.</p><div className="demo-counts"><span>{reports.length} reports</span><span>{announcements.length} announcements</span></div><button className="button button-danger" onClick={reset}><RotateCcw size={16} />Reset demo data</button></article></div></div>
}

