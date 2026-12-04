import { ArrowRight, BadgeCheck, FileText, LockKeyhole, MapPin, SearchCheck, Shield, ShieldAlert, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppData } from '../../hooks/useAppData'
import { PrototypeNotice, SectionTitle } from '../../components/common'
import { format } from 'date-fns'

const steps = [
  { icon: FileText, title: 'Share what you know', text: 'Describe an incident without creating an account or sharing your identity.' },
  { icon: BadgeCheck, title: 'Keep your reference', text: 'Receive a unique code so you can return to check your report.' },
  { icon: SearchCheck, title: 'Follow its progress', text: 'Use your code to see status updates shared for anonymous tracking.' },
]

export function HomePage() {
  const { reports, announcements } = useAppData()
  const latest = announcements.filter((item) => item.status === 'Published').slice(0, 3)
  return <>
    <section className="hero-section"><div className="container hero-grid">
      <div className="hero-copy"><span className="eyebrow"><Shield size={15} /> COMMUNITY SAFETY, TOGETHER</span><h1>Speak up. Stay anonymous. <em>Keep your community safe.</em></h1>
        <p>Share concerns confidentially and help authorized personnel understand what is happening in your community. No account or personal details required.</p>
        <div className="hero-actions"><Link to="/report" className="button button-primary">Submit an anonymous report<ArrowRight size={17} /></Link><Link to="/track-report" className="button button-secondary">Track a report</Link></div>
        <div className="hero-assurance"><LockKeyhole size={15} /><span>No registration</span><span className="assurance-dot" /><span>Optional evidence</span><span className="assurance-dot" /><span>Prototype only</span></div>
      </div>
      <div className="hero-visual">
        <div className="hero-art"><div className="art-glow" /><div className="map-lines"><i /><i /><i /><i /><i /></div><div className="map-pin pin-one"><MapPin /></div><div className="map-pin pin-two"><MapPin /></div><div className="map-pin pin-three"><MapPin /></div><div className="map-shield"><ShieldCheckIcon /></div>
          <div className="floating-card report-card"><span className="card-icon"><FileText size={17} /></span><div><strong>Community report</strong><small>Shared anonymously</small></div><BadgeCheck className="card-check" size={18} /></div>
          <div className="floating-card status-card"><span className="status-pulse" /><div><strong>Under review</strong><small>Progress is trackable</small></div></div>
          <div className="art-caption"><span>COMMUNITY FIRST</span><span>ILLUSTRATIVE DEMO</span></div>
        </div>
      </div>
    </div></section>
    <section className="trust-strip"><div className="container trust-inner"><span><LockKeyhole size={17} /> No sign-up needed</span><span><Shield size={17} /> Reports aren’t public</span><span><UsersRound size={17} /> Built around community</span></div></section>
    <section className="section container" id="how-it-works"><SectionTitle title="A clear path from report to review" link="Learn about SafeWatch" to="/about" /><div className="steps-grid">{steps.map(({ icon: Icon, title, text }, index) => <article className="step-card" key={title}><span className="step-number">0{index + 1}</span><span className="step-icon"><Icon size={21} /></span><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="section section-tinted"><div className="container category-section"><div className="category-intro"><span className="eyebrow">SHARE A CONCERN</span><h2>Many kinds of information can help.</h2><p>Choose the closest category when you submit. Your report stays private in this prototype.</p><Link className="text-link" to="/report">Start a report <ArrowRight size={15} /></Link></div><div className="category-grid">{['Theft & burglary', 'Fraud & scams', 'Suspicious activity', 'Online safety', 'Public safety', 'Something else'].map((item, index) => <div key={item} className="category-item"><span className={`category-icon tone-${index}`}><ShieldAlert size={18} /></span><span>{item}</span></div>)}</div></div></section>
    <section className="section container"><SectionTitle title="Latest safety updates" link="View all updates" to="/safety-updates" /><div className="announcement-grid">{latest.map((item) => <article className="announcement-card" key={item.id}><div className="announcement-meta"><span className="tag">{item.category}</span><span>{item.publishedAt ? format(new Date(item.publishedAt), 'MMM d, yyyy') : ''}</span></div><h3>{item.title}</h3><p>{item.description}</p><small>{item.region}</small></article>)}</div></section>
    <section className="section container"><div className="stat-callout"><div><span className="eyebrow">DEMO DATA ONLY</span><h2>See how community reports move through review.</h2><p>These are fictional prototype records. They do not represent actual incidents or local crime statistics.</p></div><div className="stat-pill"><strong>{reports.length}</strong><span>sample report records</span></div><Link className="button button-secondary" to="/admin/login">Explore admin demo</Link></div></section>
    <section className="section container"><div className="emergency-card"><span className="emergency-icon"><ShieldAlert size={22} /></span><div><strong>Immediate danger?</strong><p>SafeWatch is not an emergency service. Contact the appropriate local emergency services if someone is in immediate danger.</p></div><Link className="text-link" to="/safety-resources">Safety guidance<ArrowRight size={15} /></Link></div></section>
    <div className="container"><PrototypeNotice /></div>
  </>
}

function ShieldCheckIcon() {
  return <Shield className="shield-art-icon" size={42} strokeWidth={1.5} />
}
