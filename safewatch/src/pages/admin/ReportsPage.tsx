import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Eye, Filter, Search } from 'lucide-react'
import { format } from 'date-fns'
import { Link } from 'react-router-dom'
import { PageHeading, StatusBadge } from '../../components/common'
import { INCIDENT_CATEGORIES, REGIONS, REPORT_STATUSES, SEVERITIES } from '../../constants'
import { useAppData } from '../../hooks/useAppData'

export function ReportsPage() {
  const { reports } = useAppData()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [severity, setSeverity] = useState('')
  const [status, setStatus] = useState('')
  const [region, setRegion] = useState('')
  const [sortDesc, setSortDesc] = useState(true)
  const [page, setPage] = useState(1)
  const pageSize = 10
  const filtered = useMemo(() => reports.filter((report) =>
    `${report.referenceNumber} ${report.title} ${report.location.district} ${report.location.community}`.toLowerCase().includes(query.toLowerCase())
    && (!category || report.category === category)
    && (!severity || report.severity === severity)
    && (!status || report.status === status)
    && (!region || report.location.region === region),
  ).sort((a, b) => sortDesc ? b.submittedAt.localeCompare(a.submittedAt) : a.submittedAt.localeCompare(b.submittedAt)), [reports, query, category, severity, status, region, sortDesc])
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize)
  function filterChange(setter: (value: string) => void, value: string) { setter(value); setPage(1) }
  return <div><PageHeading eyebrow="REPORT MANAGEMENT" title="Community reports" description="Search, filter, and review submitted reports. Only authenticated demo admins can access this workspace." />
    <div className="report-tools"><label className="search-field"><Search size={17} /><input placeholder="Search reference, title, or location" value={query} onChange={(e) => filterChange(setQuery, e.target.value)} /></label><span className="result-count">{filtered.length} reports</span></div>
    <div className="filters-row"><span><Filter size={15} />Filter by</span><select aria-label="Filter by category" value={category} onChange={(e) => filterChange(setCategory, e.target.value)}><option value="">All categories</option>{INCIDENT_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Filter by severity" value={severity} onChange={(e) => filterChange(setSeverity, e.target.value)}><option value="">All priorities</option>{SEVERITIES.map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Filter by status" value={status} onChange={(e) => filterChange(setStatus, e.target.value)}><option value="">All statuses</option>{REPORT_STATUSES.map((item) => <option key={item}>{item}</option>)}</select><select aria-label="Filter by region" value={region} onChange={(e) => filterChange(setRegion, e.target.value)}><option value="">All regions</option>{REGIONS.map((item) => <option key={item}>{item}</option>)}</select></div>
    <div className="panel table-panel"><div className="table-scroll"><table className="reports-table"><thead><tr><th>Report</th><th>Category</th><th>Location</th><th>Severity</th><th><button className="table-sort" onClick={() => setSortDesc(!sortDesc)}>Submitted {sortDesc ? <ArrowDown size={14} /> : <ArrowUp size={14} />}</button></th><th>Status</th><th /></tr></thead><tbody>{rows.map((report) => <tr key={report.id}><td><Link to={`/admin/reports/${report.id}`} className="table-report-link"><strong>{report.title}</strong><small>{report.referenceNumber}</small></Link></td><td>{report.category}</td><td>{report.location.community}, {report.location.district}</td><td><span className="table-severity"><i className={`severity-dot severity-${report.severity.toLowerCase()}`} />{report.severity}</span></td><td>{format(new Date(report.submittedAt), 'MMM d, yyyy')}</td><td><StatusBadge>{report.status}</StatusBadge></td><td><Link className="icon-button table-action" to={`/admin/reports/${report.id}`} aria-label={`View ${report.referenceNumber}`}><Eye size={17} /></Link></td></tr>)}</tbody></table></div>
      {!rows.length && <div className="empty-table"><h3>No reports match these filters</h3><p>Try changing or clearing the search and filters.</p></div>}
      <div className="table-footer"><span>Showing {filtered.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}</span><div><button aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={17} /></button><span>Page {page} of {pageCount}</span><button aria-label="Next page" disabled={page >= pageCount} onClick={() => setPage(page + 1)}><ChevronRight size={17} /></button></div></div>
    </div>
  </div>
}
