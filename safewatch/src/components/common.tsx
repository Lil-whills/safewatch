import type { ButtonHTMLAttributes, PropsWithChildren, ReactNode } from 'react'
import { AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DISCLAIMER } from '../constants'

export function Brand({ admin = false }: { admin?: boolean }) {
  return <Link to={admin ? '/admin/dashboard' : '/'} className="brand">
    <span className="brand-mark"><ShieldCheck size={21} strokeWidth={2.2} /></span>
    <span><strong>SafeWatch</strong>{admin && <small>ADMIN</small>}</span>
  </Link>
}

export function Button({ children, variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>
}

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}

export function StatusBadge({ children }: PropsWithChildren) {
  const cls = String(children).toLowerCase().replaceAll(' ', '-')
  return <span className={`badge badge-${cls}`}>{children}</span>
}

export function PrototypeNotice({ compact = false }: { compact?: boolean }) {
  return <div className={`prototype-notice ${compact ? 'compact' : ''}`}><AlertTriangle size={17} /><span>{DISCLAIMER}</span></div>
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon"><ShieldCheck size={24} /></span><h3>{title}</h3>{children && <p>{children}</p>}</div>
}

export function SectionTitle({ title, link, to }: { title: string; link?: string; to?: string }) {
  return <div className="section-title"><h2>{title}</h2>{link && to && <Link to={to} className="text-link">{link}<ArrowRight size={15} /></Link>}</div>
}
