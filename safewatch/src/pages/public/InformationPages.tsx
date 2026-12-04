import { useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ArrowRight, BookOpenText, ChevronDown, CircleDot, HeartHandshake, Home, LockKeyhole, Search, ShieldAlert, ShieldCheck, Wifi } from 'lucide-react'
import { format } from 'date-fns'
import { PageHeading, PrototypeNotice, StatusBadge } from '../../components/common'
import { useAppData } from '../../hooks/useAppData'
import type { AnnouncementCategory } from '../../types'

export function TrackReportPage() {
  const [params] = useSearchParams()
  const [reference, setReference] = useState(params.get('reference') ?? '')
  const [query, setQuery] = useState(params.get('reference') ?? '')
  const [searched, setSearched] = useState(Boolean(params.get('reference')))
  const { reports } = useAppData()
  const report = searched ? reports.find((item) => item.referenceNumber.toLowerCase() === query.trim().toLowerCase()) : undefined
  const timeline = report?.statusHistory ?? []
  function search(event: React.FormEvent) {
    event.preventDefault()
    setQuery(reference)
    setSearched(true)
  }
  return <section className="container content-page">
    <PageHeading eyebrow="REPORT TRACKING" title="Check a report's progress" description="Enter the reference code you received when submitting. Only public tracking information is shown." />
    <div className="track-search-card"><form onSubmit={search} className="track-form"><label className="field">Report reference code<input value={reference} onChange={(event) => setReference(event.target.value)} placeholder="e.g. SW-2026-8KQ92P" required /></label><button className="button button-primary"><Search size={17} /> Find report</button></form></div>
    {searched && !report && <div className="track-result error-result"><strong>We couldn’t find that reference code.</strong><p>Check that you entered the code exactly as shown on your confirmation. This lookup does not reveal other reports.</p></div>}
    {report && <article className="track-result report-result"><div className="result-header"><div><span className="eyebrow">REFERENCE {report.referenceNumber}</span><h2>{report.title}</h2><p>{report.category} · Submitted {format(new Date(report.submittedAt), 'MMM d, yyyy')}</p></div><StatusBadge>{report.status}</StatusBadge></div><div className="track-meta"><div><span>Current status</span><strong>{report.status}</strong></div><div><span>Priority</span><strong>{report.severity}</strong></div><div><span>Last updated</span><strong>{format(new Date(report.updatedAt), 'MMM d, yyyy')}</strong></div></div><h3>Status history</h3><div className="public-timeline">{[...timeline].reverse().map((entry) => <div className="timeline-entry" key={entry.id}><span className="timeline-icon"><CircleDot size={16} /></span><div><strong>{entry.newStatus}</strong><small>{format(new Date(entry.timestamp), 'MMM d, yyyy · h:mm a')}</small></div></div>)}</div><div className="inline-notice"><LockKeyhole size={16} />Private investigation notes, assignments, and evidence are never shown here.</div></article>}
    <div className="track-help"><ShieldCheck size={19} /><p>SafeWatch is a browser-only prototype. If you have an emergency, contact the appropriate local emergency services.</p></div>
  </section>
}

const announcementCategories: Array<'All' | AnnouncementCategory> = ['All', 'Public Advisory', 'Crime Prevention', 'Community Awareness', 'Safety Alert', 'General Announcement']

export function SafetyUpdatesPage() {
  const { announcements } = useAppData()
  const [category, setCategory] = useState<string>('All')
  const [search, setSearch] = useState('')
  const published = useMemo(() => announcements.filter((item) => item.status === 'Published' && (category === 'All' || item.category === category) && `${item.title} ${item.description} ${item.region}`.toLowerCase().includes(search.toLowerCase())), [announcements, category, search])
  return <section className="container content-page"><PageHeading eyebrow="COMMUNITY INFORMATION" title="Safety updates" description="Practical notices for community awareness. All notices shown in this prototype are illustrative." />
    <div className="updates-controls"><label className="search-field"><Search size={17} /><input placeholder="Search updates" value={search} onChange={(event) => setSearch(event.target.value)} /></label><select value={category} onChange={(event) => setCategory(event.target.value)}>{announcementCategories.map((item) => <option key={item}>{item}</option>)}</select></div>
    {published.length ? <div className="updates-grid">{published.map((item) => <article key={item.id} className="update-card"><div className="announcement-meta"><span className="tag">{item.category}</span><span>{item.publishedAt ? format(new Date(item.publishedAt), 'MMM d, yyyy') : 'Recently published'}</span></div><h2>{item.title}</h2><p>{item.description}</p><div className="update-footer"><span>{item.region}</span><span>SafeWatch Demo</span></div></article>)}</div> : <div className="empty-state"><BookOpenText size={28} /><h3>No matching updates</h3><p>Try a different search term or category.</p></div>}
    <PrototypeNotice />
  </section>
}

const resourceCards = [
  { icon: ShieldCheck, title: 'Personal safety', text: 'Stay aware of your surroundings, let a trusted person know your plans, and choose well-lit, familiar routes where possible.' },
  { icon: Home, title: 'Home security', text: 'Secure doors and windows, keep spare keys private, and coordinate with trusted neighbours when you are away.' },
  { icon: Wifi, title: 'Online safety', text: 'Use unique passwords and multi-factor authentication. Do not share verification codes or open unexpected links.' },
  { icon: LockKeyhole, title: 'Fraud prevention', text: 'Pause before sending money. Independently verify urgent payment requests and offers that seem unusually good.' },
  { icon: HeartHandshake, title: 'Support for domestic violence', text: 'If it is safe, reach out to a trusted local support organization or healthcare professional. Use a device and channel you believe are safe.' },
  { icon: BookOpenText, title: 'Community awareness', text: 'Share verified safety information thoughtfully. Avoid publishing names, photos, or unconfirmed allegations about individuals.' },
]

export function SafetyResourcesPage() {
  return <section className="container content-page"><PageHeading eyebrow="PRACTICAL GUIDANCE" title="Safety resources" description="General educational information to support safer, more informed communities." />
    <div className="emergency-card resource-emergency"><span className="emergency-icon"><ShieldAlert size={22} /></span><div><strong>If someone is in immediate danger</strong><p>Do not wait for a SafeWatch report to be reviewed. Contact appropriate local emergency services immediately.</p></div></div>
    <div className="resource-grid">{resourceCards.map(({ icon: Icon, title, text }) => <article className="resource-card" key={title}><span className="resource-icon"><Icon size={20} /></span><h2>{title}</h2><p>{text}</p></article>)}</div>
    <div className="inline-notice"><HeartHandshake size={18} />Guidance here is general education, not legal, medical, or emergency advice. Services vary by location.</div><PrototypeNotice />
  </section>
}

export function AboutPage() {
  return <section className="container content-page about-page"><PageHeading eyebrow="ABOUT SAFEWATCH" title="A thoughtful way to share community safety information" description="SafeWatch demonstrates how anonymous reporting and careful follow-up could work together in a connected community platform." />
    <div className="about-feature"><div className="about-feature-icon"><ShieldCheck size={27} /></div><div><span className="eyebrow">YOUR COMMUNITY. YOUR VOICE. YOUR SAFETY.</span><h2>Make it easier to share concerns responsibly.</h2><p>This frontend-only demonstration shows a public reporting and tracking experience alongside an administrative review workspace. Reports submitted here stay in this browser and are not sent to police or any agency.</p><Link className="button button-primary" to="/report">Explore report submission <ArrowRight size={16} /></Link></div></div>
    <div className="values-grid"><article><h3>Anonymous by design</h3><p>Public forms do not ask for a name, email, phone number, or account.</p></article><article><h3>Careful access</h3><p>Reports are not publicly browsable; tracking requires a reference code.</p></article><article><h3>Honest about limits</h3><p>Prototype records and simulated authentication are not production security.</p></article></div>
    <PrototypeNotice />
  </section>
}

const faqs = [
  ['Is this an official police reporting channel?', 'No. SafeWatch is a demonstration platform and is not affiliated with or connected to law enforcement. It does not transmit reports to any authority.'],
  ['Do I need to create an account?', 'No. The public reporting and tracking screens do not require an account or ask for identifying details.'],
  ['How do I track a report?', 'When you submit a report in this browser, a unique reference code appears on the confirmation page. Keep it and enter it on the Track Report page.'],
  ['Are reports private?', 'They are not displayed in public pages. However, this prototype stores data in browser localStorage, which is not secure and can be inspected by anyone with access to this browser profile.'],
  ['Can I send evidence?', 'You may add up to three small image files in the demonstration form. They remain in local browser storage and are not secure evidence storage.'],
  ['What should I do in an emergency?', 'Contact the appropriate local emergency services immediately. This prototype is not monitored and cannot provide emergency response.'],
]

export function FaqPage() {
  const [open, setOpen] = useState<number | null>(0)
  return <section className="container content-page faq-page"><PageHeading eyebrow="HELP CENTRE" title="Frequently asked questions" description="Learn what SafeWatch can and cannot do in this demonstration." /><div className="faq-list">{faqs.map(([question, answer], index) => <article className={`faq-item ${open === index ? 'faq-open' : ''}`} key={question}><button onClick={() => setOpen(open === index ? null : index)} aria-expanded={open === index}><span>{question}</span><ChevronDown size={19} /></button>{open === index && <p>{answer}</p>}</article>)}</div><PrototypeNotice /></section>
}
