import { useState, type FormEvent } from 'react'
import { ArrowLeft, CalendarDays, FileImage, MapPin, Paperclip, Plus, ShieldCheck, UserRound } from 'lucide-react'
import { format } from 'date-fns'
import { Link, useParams } from 'react-router-dom'
import { PageHeading, StatusBadge } from '../../components/common'
import { REPORT_STATUSES, SEVERITIES } from '../../constants'
import { useAppData } from '../../hooks/useAppData'
import { changeReportStatus, updateReport } from '../../services/storage'
import type { ReportStatus, Severity } from '../../types'

export function ReportDetailPage() {
  const { id = '' } = useParams()
  const { reports, officers } = useAppData()
  const report = reports.find((item) => item.id === id)
  const [note, setNote] = useState('')
  const [action, setAction] = useState('')
  if (!report) return <div className="not-found"><h1>Report not found</h1><p>This record may have been removed from the demo data.</p><Link className="button button-secondary" to="/admin/reports"><ArrowLeft size={16} />Back to reports</Link></div>
  const referenceNumber = report.referenceNumber
  const officer = officers.find((item) => item.id === report.assignedOfficerId)
  function setSeverity(value: Severity) {
    if (value === report?.severity) return
    updateReport(id, (current) => ({ ...current, severity: value, updatedAt: new Date().toISOString() }), { action: 'Priority changed', description: `${referenceNumber} priority changed to ${value}.` })
  }
  function assignOfficer(value: string) {
    updateReport(id, (current) => ({ ...current, assignedOfficerId: value || null, updatedAt: new Date().toISOString() }), { action: 'Officer assigned', description: `${referenceNumber} assignment updated.` })
  }
  function addNote(event: FormEvent) {
    event.preventDefault()
    if (!note.trim()) return
    const content = note.trim()
    updateReport(id, (current) => ({ ...current, updatedAt: new Date().toISOString(), internalNotes: [{ id: crypto.randomUUID(), content, author: 'Demo Administrator', createdAt: new Date().toISOString() }, ...current.internalNotes] }), { action: 'Investigation note added', description: `Private note added to ${referenceNumber}.` })
    setNote('')
  }
  function addFollowUp(event: FormEvent) {
    event.preventDefault()
    if (!action.trim()) return
    const content = action.trim()
    updateReport(id, (current) => ({ ...current, updatedAt: new Date().toISOString(), followUpActions: [{ id: crypto.randomUUID(), content, author: 'Demo Administrator', createdAt: new Date().toISOString() }, ...current.followUpActions] }), { action: 'Follow-up recorded', description: `${referenceNumber}: ${content}` })
    setAction('')
  }
  return <div className="investigation-page"><Link to="/admin/reports" className="back-link"><ArrowLeft size={16} />All reports</Link>
    <PageHeading eyebrow={`INVESTIGATION WORKSPACE · ${report.referenceNumber}`} title={report.title} description="Review report information and record demonstration investigation activity." action={<StatusBadge>{report.status}</StatusBadge>} />
    <div className="investigation-grid"><div className="investigation-main">
      <article className="panel detail-panel"><div className="panel-heading"><div><h2>Incident overview</h2><p>Submitted {format(new Date(report.submittedAt), 'MMMM d, yyyy · h:mm a')}</p></div><span className={`severity-label severity-label-${report.severity.toLowerCase()}`}>{report.severity} priority</span></div><p className="incident-description">{report.description}</p><div className="detail-meta-grid"><div><span>Category</span><strong>{report.category}</strong></div><div><span>Incident date & time</span><strong>{report.incidentDate} · {report.incidentTime}</strong></div><div><span>Location</span><strong><MapPin size={14} />{report.location.community}, {report.location.district}, {report.location.region}</strong></div><div><span>Landmark</span><strong>{report.location.landmark || 'Not provided'}</strong></div></div></article>
      <article className="panel detail-panel"><div className="panel-heading"><div><h2>Supporting evidence</h2><p>{report.attachments.length} attachment(s) submitted</p></div><Paperclip size={18} /></div>{report.attachments.length ? <div className="evidence-grid">{report.attachments.map((file) => <a href={file.dataUrl} target="_blank" rel="noreferrer" key={file.id}><img src={file.dataUrl} alt={file.name} /><span><FileImage size={15} />{file.name}</span></a>)}</div> : <p className="muted">No attachments were provided with this report.</p>}<div className="inline-notice"><ShieldCheck size={16} />Evidence is stored in this browser only. Do not treat this prototype as secure evidence storage.</div></article>
      <article className="panel detail-panel"><div className="panel-heading"><div><h2>Private investigation notes</h2><p>Only visible in the simulated admin workspace.</p></div></div><form className="inline-form" onSubmit={addNote}><textarea rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Add a private note…" /><button className="button button-primary" disabled={!note.trim()}><Plus size={16} />Add note</button></form>{report.internalNotes.length ? <div className="private-notes">{report.internalNotes.map((entry) => <div className="private-note" key={entry.id}><div><strong>{entry.author}</strong><small>{format(new Date(entry.createdAt), 'MMM d, yyyy · h:mm a')}</small></div><p>{entry.content}</p></div>)}</div> : <p className="muted">No private notes recorded.</p>}</article>
      <article className="panel detail-panel"><div className="panel-heading"><div><h2>Follow-up actions</h2><p>Record review actions taken for this demo report.</p></div></div><form className="inline-form" onSubmit={addFollowUp}><input value={action} onChange={(event) => setAction(event.target.value)} placeholder="e.g. Initial review completed" /><button className="button button-secondary" disabled={!action.trim()}><Plus size={16} />Record action</button></form>{report.followUpActions.length ? <div className="history-list">{report.followUpActions.map((entry) => <div className="history-entry" key={entry.id}><CalendarDays size={16} /><div><strong>{entry.content}</strong><small>{entry.author} · {format(new Date(entry.createdAt), 'MMM d, yyyy h:mm a')}</small></div></div>)}</div> : <p className="muted">No follow-up actions yet.</p>}</article>
    </div><aside className="investigation-side">
      <article className="panel control-panel"><h2>Investigation controls</h2><label className="field">Report status<select value={report.status} onChange={(event) => changeReportStatus(id, event.target.value as ReportStatus)}>{REPORT_STATUSES.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field">Priority<select value={report.severity} onChange={(event) => setSeverity(event.target.value as Severity)}>{SEVERITIES.map((item) => <option key={item}>{item}</option>)}</select></label><label className="field">Assigned officer<select value={report.assignedOfficerId ?? ''} onChange={(event) => assignOfficer(event.target.value)}><option value="">Unassigned</option>{officers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.rank}</option>)}</select></label>{officer && <div className="assigned-officer"><span className="avatar"><UserRound size={16} /></span><div><strong>{officer.name}</strong><small>{officer.badgeNumber} · Fictional demo officer</small></div></div>}</article>
      <article className="panel history-panel"><h2>Status history</h2><div className="private-timeline">{[...report.statusHistory].reverse().map((entry) => <div className="private-timeline-entry" key={entry.id}><span className="timeline-icon"><StatusBadge>{entry.newStatus}</StatusBadge></span><div><strong>{entry.previousStatus ? `${entry.previousStatus} → ${entry.newStatus}` : entry.newStatus}</strong><small>{entry.changedBy} · {format(new Date(entry.timestamp), 'MMM d, yyyy h:mm a')}</small></div></div>)}</div></article>
    </aside></div>
  </div>
}
