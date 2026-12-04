import { Activity, AlertTriangle, ArrowRight, CheckCircle2, Clock3, FileText, ShieldAlert } from 'lucide-react'
import { format, startOfMonth, subMonths } from 'date-fns'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { PageHeading, SectionTitle, StatusBadge } from '../../components/common'
import { useAppData } from '../../hooks/useAppData'
import { REPORT_STATUSES, SEVERITIES } from '../../constants'

const colors: Record<string, string> = { Submitted: '#f59e0b', 'Under Review': '#2563eb', Investigating: '#8b5cf6', Resolved: '#16a36a', Dismissed: '#94a3b8' }

export function AdminDashboard() {
  const { reports, activity } = useAppData()
  const count = (status: string) => reports.filter((report) => report.status === status).length
  const stats = [
    { title: 'Total reports', value: reports.length, icon: FileText, color: 'blue' },
    { title: 'Awaiting review', value: count('Submitted'), icon: Clock3, color: 'amber' },
    { title: 'Under review', value: count('Under Review'), icon: Activity, color: 'indigo' },
    { title: 'Investigating', value: count('Investigating'), icon: ShieldAlert, color: 'purple' },
    { title: 'Resolved', value: count('Resolved'), icon: CheckCircle2, color: 'green' },
    { title: 'Critical priority', value: reports.filter((report) => report.severity === 'Critical').length, icon: AlertTriangle, color: 'red' },
  ]
  const statusData = REPORT_STATUSES.map((status) => ({ name: status, total: count(status) }))
  const severityData = SEVERITIES.map((severity) => ({ name: severity, value: reports.filter((report) => report.severity === severity).length }))
  const monthData = Array.from({ length: 6 }, (_, index) => {
    const month = startOfMonth(subMonths(new Date(), 5 - index))
    const key = format(month, 'yyyy-MM')
    return { name: format(month, 'MMM'), total: reports.filter((report) => format(new Date(report.submittedAt), 'yyyy-MM') === key).length }
  })
  const categoryData = Object.entries(reports.reduce<Record<string, number>>((acc, report) => { acc[report.category] = (acc[report.category] ?? 0) + 1; return acc }, {}))
    .map(([name, value]) => ({ name: name.replace(' and ', ' & '), value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6)
  const regionData = Object.entries(reports.reduce<Record<string, number>>((acc, report) => { acc[report.location.region] = (acc[report.location.region] ?? 0) + 1; return acc }, {}))
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
  const recent = [...reports].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, 5)
  const highPriority = reports.filter((report) => report.severity === 'Critical' || report.severity === 'High').slice(0, 4)
  return <div><PageHeading eyebrow="ADMINISTRATIVE OVERVIEW" title="Good morning, administrator" description="Review activity and keep up with incoming community reports." action={<Link className="button button-primary" to="/admin/reports">View all reports <ArrowRight size={16} /></Link>} />
    <div className="stat-grid admin-stat-grid">{stats.map(({ title, value, icon: Icon, color }) => <article className="stat-card" key={title}><span className={`stat-icon ${color}`}><Icon size={19} /></span><span>{title}</span><strong>{value}</strong><small>Illustrative demo data</small></article>)}</div>
    <div className="chart-grid"><article className="panel chart-panel"><div className="panel-heading"><div><h2>Reports over time</h2><p>Submissions by month · illustrative data</p></div></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthData} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}><CartesianGrid stroke="#edf1f6" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="total" fill="#4a82d4" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></article>
      <article className="panel chart-panel"><div className="panel-heading"><div><h2>Reports by category</h2><p>Most common categories in this browser</p></div></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={categoryData} layout="vertical" margin={{ top: 4, right: 15, left: 10, bottom: 4 }}><CartesianGrid stroke="#edf1f6" horizontal={false} /><XAxis type="number" allowDecimals={false} tick={{ fontSize: 9 }} axisLine={false} tickLine={false} /><YAxis type="category" dataKey="name" width={112} tick={{ fontSize: 8 }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="value" fill="#5c8bd5" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></div></article>
      <article className="panel chart-panel"><div className="panel-heading"><div><h2>Reports by status</h2><p>Current records in this browser</p></div></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={statusData} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}><CartesianGrid stroke="#edf1f6" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="total" radius={[5, 5, 0, 0]}>{statusData.map((item) => <Cell key={item.name} fill={colors[item.name]} />)}</Bar></BarChart></ResponsiveContainer></div></article>
      <article className="panel chart-panel"><div className="panel-heading"><div><h2>Severity mix</h2><p>Priorities across all reports</p></div></div><div className="chart-area chart-donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={severityData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={4}>{severityData.map((item, index) => <Cell key={item.name} fill={['#22a06b', '#e9a23b', '#ed7d3a', '#df5757'][index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="donut-label"><strong>{reports.length}</strong><small>reports</small></div></div><div className="chart-legend">{severityData.map((item, index) => <span key={item.name}><i style={{ background: ['#22a06b', '#e9a23b', '#ed7d3a', '#df5757'][index] }} />{item.name} <b>{item.value}</b></span>)}</div></article>
      <article className="panel chart-panel"><div className="panel-heading"><div><h2>Regional distribution</h2><p>Sample records by region</p></div></div><div className="chart-area"><ResponsiveContainer width="100%" height="100%"><BarChart data={regionData} layout="vertical" margin={{ top: 4, right: 15, left: 10, bottom: 4 }}><CartesianGrid stroke="#edf1f6" horizontal={false} /><XAxis type="number" allowDecimals={false} tick={{ fontSize: 9 }} axisLine={false} tickLine={false} /><YAxis type="category" dataKey="name" width={95} tick={{ fontSize: 8 }} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="value" fill="#6a9c8a" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></div></article></div>
    <div className="admin-lower-grid"><article className="panel"><SectionTitle title="Recent submissions" link="All reports" to="/admin/reports" /><div className="compact-report-list">{recent.map((report) => <Link className="compact-report" to={`/admin/reports/${report.id}`} key={report.id}><span className="list-report-icon"><FileText size={17} /></span><span className="compact-report-main"><strong>{report.title}</strong><small>{report.referenceNumber} · {format(new Date(report.submittedAt), 'MMM d')}</small></span><StatusBadge>{report.status}</StatusBadge></Link>)}</div></article>
      <article className="panel"><SectionTitle title="Priority attention" link="Review queue" to="/admin/reports" /><div className="priority-list">{highPriority.map((report) => <Link key={report.id} to={`/admin/reports/${report.id}`} className="priority-item"><span className={`severity-dot severity-${report.severity.toLowerCase()}`} /><div><strong>{report.title}</strong><small>{report.referenceNumber} · {report.location.district}</small></div><span className={`priority-label priority-${report.severity.toLowerCase()}`}>{report.severity}</span></Link>)}{!highPriority.length && <p className="muted">No high-priority reports right now.</p>}</div></article></div>
    <article className="panel activity-preview"><SectionTitle title="Recent admin activity" link="View activity" to="/admin/activity" /><div className="activity-list">{activity.slice(0, 4).map((entry) => <div className="activity-row" key={entry.id}><span className="activity-mark"><Activity size={15} /></span><div><strong>{entry.action}</strong><p>{entry.description}</p><small>{entry.performedBy} · {format(new Date(entry.timestamp), 'MMM d, h:mm a')}</small></div></div>)}</div></article>
    <p className="admin-data-footnote">All charts, counts, and reports are illustrative prototype data stored in localStorage.</p>
  </div>
}
