import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Activity, Bell, ChartNoAxesCombined, FileText, LayoutDashboard, LogOut, Menu, Megaphone, Settings, X } from 'lucide-react'
import { Brand, PrototypeNotice } from './common'
import { ADMIN_KEY } from '../services/auth'
import { logActivity } from '../services/storage'

const adminLinks = [
  ['/admin/dashboard', 'Overview', LayoutDashboard],
  ['/admin/reports', 'Reports', FileText],
  ['/admin/analytics', 'Analytics', ChartNoAxesCombined],
  ['/admin/announcements', 'Announcements', Megaphone],
  ['/admin/activity', 'Activity log', Activity],
  ['/admin/settings', 'Settings', Settings],
] as const

export function AdminLayout() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  function logout() {
    logActivity('Logout', 'Demo Administrator signed out.')
    localStorage.removeItem(ADMIN_KEY)
    navigate('/admin/login')
  }
  return <div className="admin-shell">
    <aside className={`admin-sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><Brand admin /></div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="sidebar-nav">{adminLinks.map(([to, label, Icon]) => <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setOpen(false)}><Icon size={18} /><span>{label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><PrototypeNotice compact /><button className="sidebar-logout" onClick={logout}><LogOut size={17} />Sign out</button></div>
    </aside>
    {open && <button className="sidebar-scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}
    <section className="admin-main">
      <header className="admin-topbar"><button className="mobile-menu admin-menu" aria-label="Open menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button><span className="breadcrumb">SafeWatch <span>/</span> Administration</span><div className="admin-profile"><Link className="icon-button" aria-label="View activity notifications" to="/admin/activity"><Bell size={18} /></Link><span className="avatar">DA</span><div><strong>Demo Administrator</strong><small>Prototype account</small></div><button className="topbar-logout" onClick={logout}>Sign out</button></div></header>
      <main className="admin-content"><Outlet /></main>
    </section>
  </div>
}
