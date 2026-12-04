import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminLayout } from './components/AdminLayout'
import { PublicLayout } from './components/PublicLayout'
import { isAdminAuthenticated } from './services/auth'
import { HomePage } from './pages/public/HomePage'
import { ReportPage } from './pages/public/ReportPage'
import { AboutPage, FaqPage, SafetyResourcesPage, SafetyUpdatesPage, TrackReportPage } from './pages/public/InformationPages'
import { ReportsPage } from './pages/admin/ReportsPage'
import { ReportDetailPage } from './pages/admin/ReportDetailPage'
import { ActivityPage, AnalyticsPage, AnnouncementsAdminPage, SettingsPage } from './pages/admin/AdminUtilityPages'
import { LoginPage } from './pages/admin/LoginPage'

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then((module) => ({ default: module.AdminDashboard })))

function AdminGuard() {
  return isAdminAuthenticated() ? <AdminLayout /> : <Navigate to="/admin/login" replace />
}

export default function App() {
  return <Routes>
    <Route element={<PublicLayout />}>
      <Route index element={<HomePage />} />
      <Route path="report" element={<ReportPage />} />
      <Route path="track-report" element={<TrackReportPage />} />
      <Route path="safety-updates" element={<SafetyUpdatesPage />} />
      <Route path="safety-resources" element={<SafetyResourcesPage />} />
      <Route path="about" element={<AboutPage />} />
      <Route path="faq" element={<FaqPage />} />
    </Route>
    <Route path="admin/login" element={<LoginPage />} />
    <Route path="admin" element={<AdminGuard />}>
      <Route index element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<Suspense fallback={<p className="loading-state">Loading dashboard…</p>}><AdminDashboard /></Suspense>} />
      <Route path="reports" element={<ReportsPage />} />
      <Route path="reports/:id" element={<ReportDetailPage />} />
      <Route path="analytics" element={<AnalyticsPage />} />
      <Route path="announcements" element={<AnnouncementsAdminPage />} />
      <Route path="activity" element={<ActivityPage />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
}
