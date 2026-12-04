import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Brand, PrototypeNotice } from './common'

const links = [
  ['/', 'Home'],
  ['/#how-it-works', 'How it works'],
  ['/safety-updates', 'Safety updates'],
  ['/safety-resources', 'Resources'],
  ['/about', 'About'],
]

export function PublicLayout() {
  const [open, setOpen] = useState(false)
  return <div className="public-shell">
    <header className="public-header">
      <div className="container nav-container">
        <Brand />
        <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav className={`public-nav ${open ? 'nav-open' : ''}`}>
          {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>{label}</NavLink>)}
          <Link className="nav-track" to="/track-report" onClick={() => setOpen(false)}>Track report</Link>
          <Link className="button button-primary nav-cta" to="/report" onClick={() => setOpen(false)}>Submit a report</Link>
        </nav>
      </div>
    </header>
    <main><Outlet /></main>
    <footer className="public-footer">
      <div className="container footer-main">
        <div><Brand /><p>Stronger communities start with information shared responsibly.</p></div>
        <div><strong>Explore</strong><Link to="/report">Submit a report</Link><Link to="/track-report">Track a report</Link><Link to="/safety-updates">Safety updates</Link></div>
        <div><strong>Learn</strong><Link to="/safety-resources">Safety resources</Link><Link to="/about">About SafeWatch</Link><Link to="/faq">Frequently asked questions</Link></div>
        <div><strong>Administration</strong><Link to="/admin/login">Admin demo portal</Link></div>
      </div>
      <div className="container footer-bottom"><PrototypeNotice compact /><span>© {new Date().getFullYear()} SafeWatch Demo</span></div>
    </footer>
  </div>
}
