import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { AppShell } from './components/layout/AppShell'
import { useAuth } from './context/AuthContext'

import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import Profile from './pages/auth/Profile'
import ChangePassword from './pages/ChangePassword'
import Dashboard from './pages/Dashboard'
import Notifications from './pages/Notifications'
import Search from './pages/Search'
import Webmail from './pages/Webmail'
import NotFound from './pages/NotFound'

const QA_ENABLED = import.meta.env.VITE_QA === 'true'

// Admin-only surfaces are loaded on demand so the daily-use bundle stays small.
const Brands = lazy(() => import('./pages/Brands'))
const Teams = lazy(() => import('./pages/Teams'))
const TeamOverview = lazy(() => import('./pages/TeamOverview'))
const Users = lazy(() => import('./pages/Users'))
const UserDetail = lazy(() => import('./pages/UserDetail'))
const Domains = lazy(() => import('./pages/Domains'))
const DomainDetail = lazy(() => import('./pages/DomainDetail'))
const Accounts = lazy(() => import('./pages/Accounts'))
const AccountDetail = lazy(() => import('./pages/AccountDetail'))
const ActivityLogs = lazy(() => import('./pages/ActivityLogs'))
const MailActivity = lazy(() => import('./pages/MailActivity'))
const LoginAudits = lazy(() => import('./pages/LoginAudits'))
const QueueMonitor = lazy(() => import('./pages/QueueMonitor'))
const ImapStatus = lazy(() => import('./pages/ImapStatus'))
const OpsConsole = lazy(() => import('./pages/OpsConsole'))
const WorkflowGuide = lazy(() => import('./pages/WorkflowGuide'))
const QaAudit = QA_ENABLED ? lazy(() => import('./pages/QaAudit')) : null
const QaHub = QA_ENABLED ? lazy(() => import('./pages/QaHub')) : null
const QaAudit2 = QA_ENABLED ? lazy(() => import('./pages/QaAudit2')) : null
const QaAudit3 = QA_ENABLED ? lazy(() => import('./pages/QaAudit3')) : null
const QaAudit4 = QA_ENABLED ? lazy(() => import('./pages/QaAudit4')) : null
const QaAudit5 = QA_ENABLED ? lazy(() => import('./pages/QaAudit5')) : null
const QaAudit6 = QA_ENABLED ? lazy(() => import('./pages/QaAudit6')) : null
const QaAudit7 = QA_ENABLED ? lazy(() => import('./pages/QaAudit7')) : null
const QaAudit8 = QA_ENABLED ? lazy(() => import('./pages/QaAudit8')) : null
const QaAudit9 = QA_ENABLED ? lazy(() => import('./pages/QaAudit9')) : null
const QaAudit10 = QA_ENABLED ? lazy(() => import('./pages/QaAudit10')) : null
const QaAudit11 = QA_ENABLED ? lazy(() => import('./pages/QaAudit11')) : null
const QaAudit12 = QA_ENABLED ? lazy(() => import('./pages/QaAudit12')) : null
const QaAudit13 = QA_ENABLED ? lazy(() => import('./pages/QaAudit13')) : null
const QaAudit14 = QA_ENABLED ? lazy(() => import('./pages/QaAudit14')) : null
const QaAudit15 = QA_ENABLED ? lazy(() => import('./pages/QaAudit15')) : null
const QaAudit16 = QA_ENABLED ? lazy(() => import('./pages/QaAudit16')) : null
const QaAudit17 = QA_ENABLED ? lazy(() => import('./pages/QaAudit17')) : null
const QaAudit18 = QA_ENABLED ? lazy(() => import('./pages/QaAudit18')) : null
const QaAudit19 = QA_ENABLED ? lazy(() => import('./pages/QaAudit19')) : null
const QaAudit20 = QA_ENABLED ? lazy(() => import('./pages/QaAudit20')) : null
const QaAudit21 = QA_ENABLED ? lazy(() => import('./pages/QaAudit21')) : null
const QaAudit22 = QA_ENABLED ? lazy(() => import('./pages/QaAudit22')) : null
const QaAudit23 = QA_ENABLED ? lazy(() => import('./pages/QaAudit23')) : null
const QaAudit24 = QA_ENABLED ? lazy(() => import('./pages/QaAudit24')) : null
const QaAudit25 = QA_ENABLED ? lazy(() => import('./pages/QaAudit25')) : null
const QaAudit26 = QA_ENABLED ? lazy(() => import('./pages/QaAudit26')) : null
const QaAudit27 = QA_ENABLED ? lazy(() => import('./pages/QaAudit27')) : null
const QaAudit28 = QA_ENABLED ? lazy(() => import('./pages/QaAudit28')) : null
const QaAudit29 = QA_ENABLED ? lazy(() => import('./pages/QaAudit29')) : null
const QaAudit30 = QA_ENABLED ? lazy(() => import('./pages/QaAudit30')) : null
const QaAudit31 = QA_ENABLED ? lazy(() => import('./pages/QaAudit31')) : null
const QaAudit32 = QA_ENABLED ? lazy(() => import('./pages/QaAudit32')) : null
const QaAudit33 = QA_ENABLED ? lazy(() => import('./pages/QaAudit33')) : null
const QaAudit34 = QA_ENABLED ? lazy(() => import('./pages/QaAudit34')) : null
const QaAudit35 = QA_ENABLED ? lazy(() => import('./pages/QaAudit35')) : null
const QaAudit36 = QA_ENABLED ? lazy(() => import('./pages/QaAudit36')) : null
const QaAudit37 = QA_ENABLED ? lazy(() => import('./pages/QaAudit37')) : null
const QaAudit38 = QA_ENABLED ? lazy(() => import('./pages/QaAudit38')) : null
const QaAudit39 = QA_ENABLED ? lazy(() => import('./pages/QaAudit39')) : null
const QaAudit40 = QA_ENABLED ? lazy(() => import('./pages/QaAudit40')) : null
const QaAudit41 = QA_ENABLED ? lazy(() => import('./pages/QaAudit41')) : null
const QaAudit42 = QA_ENABLED ? lazy(() => import('./pages/QaAudit42')) : null
const QaAudit43 = QA_ENABLED ? lazy(() => import('./pages/QaAudit43')) : null
const QaAudit44 = QA_ENABLED ? lazy(() => import('./pages/QaAudit44')) : null
const QaAudit45 = QA_ENABLED ? lazy(() => import('./pages/QaAudit45')) : null
const QaAudit46 = QA_ENABLED ? lazy(() => import('./pages/QaAudit46')) : null
const QaAudit47 = QA_ENABLED ? lazy(() => import('./pages/QaAudit47')) : null
const QaAudit48 = QA_ENABLED ? lazy(() => import('./pages/QaAudit48')) : null
const QaAudit49 = QA_ENABLED ? lazy(() => import('./pages/QaAudit49')) : null
const QaAudit50 = QA_ENABLED ? lazy(() => import('./pages/QaAudit50')) : null
const QaAudit51 = QA_ENABLED ? lazy(() => import('./pages/QaAudit51')) : null
const QaAudit52 = QA_ENABLED ? lazy(() => import('./pages/QaAudit52')) : null
const QaAudit53 = QA_ENABLED ? lazy(() => import('./pages/QaAudit53')) : null
const QaAudit54 = QA_ENABLED ? lazy(() => import('./pages/QaAudit54')) : null
const QaAudit55 = QA_ENABLED ? lazy(() => import('./pages/QaAudit55')) : null
const QaAudit56 = QA_ENABLED ? lazy(() => import('./pages/QaAudit56')) : null
const QaAudit57 = QA_ENABLED ? lazy(() => import('./pages/QaAudit57')) : null
const QaAudit58 = QA_ENABLED ? lazy(() => import('./pages/QaAudit58')) : null
const QaAudit59 = QA_ENABLED ? lazy(() => import('./pages/QaAudit59')) : null
const QaAudit60 = QA_ENABLED ? lazy(() => import('./pages/QaAudit60')) : null
const QaAudit61 = QA_ENABLED ? lazy(() => import('./pages/QaAudit61')) : null
const QaAudit63 = QA_ENABLED ? lazy(() => import('./pages/QaAudit63')) : null
const QaAudit64 = QA_ENABLED ? lazy(() => import('./pages/QaAudit64')) : null
const QaAudit65 = QA_ENABLED ? lazy(() => import('./pages/QaAudit65')) : null
const QaAudit66 = QA_ENABLED ? lazy(() => import('./pages/QaAudit66')) : null
const QaAudit67 = QA_ENABLED ? lazy(() => import('./pages/QaAudit67')) : null

function Protected({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <AppShell><Forbidden /></AppShell>
  return <AppShell>{children}</AppShell>
}
function Forbidden() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <div className="text-5xl font-bold text-red-500">403</div>
      <h1 className="text-xl font-semibold mt-3">Access denied</h1>
      <p className="text-sm text-muted mt-1">Your role does not have permission to view this module.</p>
      <a href="/dashboard" className="mt-5 text-indigo-500 text-sm font-semibold hover:underline">Back to dashboard →</a>
    </div>
  )
}
function Guest({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>
  return user ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>}>
      <Routes>
        <Route path="/login" element={<Guest><Login /></Guest>} />
        <Route path="/register" element={<Guest><Register /></Guest>} />
        <Route path="/forgot-password" element={<Guest><ForgotPassword /></Guest>} />
        <Route path="/reset-password" element={<Guest><ResetPassword /></Guest>} />

        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/brands" element={<Protected roles={['super-admin', 'admin']}><Brands /></Protected>} />
        <Route path="/brands/:id" element={<Protected roles={['super-admin', 'admin']}><Brands /></Protected>} />
        <Route path="/teams" element={<Protected roles={['super-admin', 'admin', 'team-lead']}><Teams /></Protected>} />
        <Route path="/team-overview" element={<Protected roles={['super-admin', 'admin', 'team-lead']}><TeamOverview /></Protected>} />
        <Route path="/users" element={<Protected roles={['super-admin', 'admin']}><Users /></Protected>} />
        <Route path="/users/:id" element={<Protected roles={['super-admin', 'admin']}><UserDetail /></Protected>} />
        <Route path="/domains" element={<Protected roles={['super-admin', 'admin', 'team-lead']}><Domains /></Protected>} />
        <Route path="/domains/:id" element={<Protected roles={['super-admin', 'admin', 'team-lead']}><DomainDetail /></Protected>} />
        <Route path="/accounts" element={<Protected roles={['super-admin', 'admin']}><Accounts /></Protected>} />
        <Route path="/accounts/:id" element={<Protected roles={['super-admin', 'admin']}><AccountDetail /></Protected>} />
        <Route path="/notifications" element={<Protected><Notifications /></Protected>} />
        <Route path="/search" element={<Protected><Search /></Protected>} />
        <Route path="/webmail" element={<Protected><Webmail /></Protected>} />
        <Route path="/webmail/:id" element={<Protected><Webmail /></Protected>} />
        <Route path="/activity-logs" element={<Protected roles={['super-admin']}><ActivityLogs /></Protected>} />
        <Route path="/mail-activity" element={<Protected roles={['super-admin', 'admin']}><MailActivity /></Protected>} />
        <Route path="/login-audits" element={<Protected roles={['super-admin']}><LoginAudits /></Protected>} />
        <Route path="/queue-monitor" element={<Protected roles={['super-admin']}><QueueMonitor /></Protected>} />
        <Route path="/imap-status" element={<Protected roles={['super-admin']}><ImapStatus /></Protected>} />
        <Route path="/profile" element={<Protected><Profile /></Protected>} />
        <Route path="/change-password" element={<Protected><ChangePassword /></Protected>} />
        <Route path="/ops" element={<Protected roles={['super-admin','admin']}><OpsConsole /></Protected>} />
        <Route path="/workflow" element={<Protected roles={['super-admin']}><WorkflowGuide /></Protected>} />
        {QA_ENABLED && (<>
        <Route path="/qa" element={<Protected roles={['super-admin']}><QaHub /></Protected>} />
        <Route path="/qa1" element={<Protected roles={['super-admin']}><QaAudit /></Protected>} />
        <Route path="/qa2" element={<Protected roles={['super-admin']}><QaAudit2 /></Protected>} />
        <Route path="/qa3" element={<Protected roles={['super-admin']}><QaAudit3 /></Protected>} />
        <Route path="/qa4" element={<Protected roles={['super-admin']}><QaAudit4 /></Protected>} />
        <Route path="/qa5" element={<Protected roles={['super-admin']}><QaAudit5 /></Protected>} />
        <Route path="/qa6" element={<Protected roles={['super-admin']}><QaAudit6 /></Protected>} />
        <Route path="/qa7" element={<Protected roles={['super-admin']}><QaAudit7 /></Protected>} />
        <Route path="/qa8" element={<Protected roles={['super-admin']}><QaAudit8 /></Protected>} />
        <Route path="/qa9" element={<Protected roles={['super-admin']}><QaAudit9 /></Protected>} />
        <Route path="/qa10" element={<Protected roles={['super-admin']}><QaAudit10 /></Protected>} />
        <Route path="/qa11" element={<Protected roles={['super-admin']}><QaAudit11 /></Protected>} />
        <Route path="/qa12" element={<Protected roles={['super-admin']}><QaAudit12 /></Protected>} />
        <Route path="/qa13" element={<Protected roles={['super-admin']}><QaAudit13 /></Protected>} />
        <Route path="/qa14" element={<Protected roles={['super-admin']}><QaAudit14 /></Protected>} />
        <Route path="/qa15" element={<Protected roles={['super-admin']}><QaAudit15 /></Protected>} />
        <Route path="/qa16" element={<Protected roles={['super-admin']}><QaAudit16 /></Protected>} />
        <Route path="/qa17" element={<Protected roles={['super-admin']}><QaAudit17 /></Protected>} />
        <Route path="/qa18" element={<Protected roles={['super-admin']}><QaAudit18 /></Protected>} />
        <Route path="/qa19" element={<Protected roles={['super-admin']}><QaAudit19 /></Protected>} />
        <Route path="/qa20" element={<Protected roles={['super-admin']}><QaAudit20 /></Protected>} />
        <Route path="/qa21" element={<Protected roles={['super-admin']}><QaAudit21 /></Protected>} />
        <Route path="/qa22" element={<Protected roles={['super-admin']}><QaAudit22 /></Protected>} />
        <Route path="/qa23" element={<Protected roles={['super-admin']}><QaAudit23 /></Protected>} />
        <Route path="/qa24" element={<Protected roles={['super-admin']}><QaAudit24 /></Protected>} />
        <Route path="/qa25" element={<Protected roles={['super-admin']}><QaAudit25 /></Protected>} />
        <Route path="/qa26" element={<Protected roles={['super-admin']}><QaAudit26 /></Protected>} />
        <Route path="/qa27" element={<Protected roles={['super-admin']}><QaAudit27 /></Protected>} />
        <Route path="/qa28" element={<Protected roles={['super-admin']}><QaAudit28 /></Protected>} />
        <Route path="/qa29" element={<Protected roles={['super-admin']}><QaAudit29 /></Protected>} />
        <Route path="/qa30" element={<Protected roles={['super-admin']}><QaAudit30 /></Protected>} />
        <Route path="/qa31" element={<Protected roles={['super-admin']}><QaAudit31 /></Protected>} />
        <Route path="/qa32" element={<Protected roles={['super-admin']}><QaAudit32 /></Protected>} />
        <Route path="/qa33" element={<Protected roles={['super-admin']}><QaAudit33 /></Protected>} />
        <Route path="/qa34" element={<Protected roles={['super-admin']}><QaAudit34 /></Protected>} />
        <Route path="/qa35" element={<Protected roles={['super-admin']}><QaAudit35 /></Protected>} />
        <Route path="/qa36" element={<Protected roles={['super-admin']}><QaAudit36 /></Protected>} />
        <Route path="/qa37" element={<Protected roles={['super-admin']}><QaAudit37 /></Protected>} />
        <Route path="/qa38" element={<Protected roles={['super-admin']}><QaAudit38 /></Protected>} />
        <Route path="/qa39" element={<Protected roles={['super-admin']}><QaAudit39 /></Protected>} />
        <Route path="/qa40" element={<Protected roles={['super-admin']}><QaAudit40 /></Protected>} />
        <Route path="/qa41" element={<Protected roles={['super-admin']}><QaAudit41 /></Protected>} />
        <Route path="/qa42" element={<Protected roles={['super-admin']}><QaAudit42 /></Protected>} />
        <Route path="/qa43" element={<Protected roles={['super-admin']}><QaAudit43 /></Protected>} />
        <Route path="/qa44" element={<Protected roles={['super-admin']}><QaAudit44 /></Protected>} />
        <Route path="/qa45" element={<Protected roles={['super-admin']}><QaAudit45 /></Protected>} />
        <Route path="/qa46" element={<Protected roles={['super-admin']}><QaAudit46 /></Protected>} />
        <Route path="/qa47" element={<Protected roles={['super-admin']}><QaAudit47 /></Protected>} />
        <Route path="/qa48" element={<Protected roles={['super-admin']}><QaAudit48 /></Protected>} />
        <Route path="/qa49" element={<Protected roles={['super-admin']}><QaAudit49 /></Protected>} />
        <Route path="/qa50" element={<Protected roles={['super-admin']}><QaAudit50 /></Protected>} />
        <Route path="/qa51" element={<Protected roles={['super-admin']}><QaAudit51 /></Protected>} />
        <Route path="/qa52" element={<Protected roles={['super-admin']}><QaAudit52 /></Protected>} />
        <Route path="/qa53" element={<Protected roles={['super-admin']}><QaAudit53 /></Protected>} />
        <Route path="/qa54" element={<Protected roles={['super-admin']}><QaAudit54 /></Protected>} />
        <Route path="/qa55" element={<Protected roles={['super-admin']}><QaAudit55 /></Protected>} />
        <Route path="/qa56" element={<Protected roles={['super-admin']}><QaAudit56 /></Protected>} />
        <Route path="/qa57" element={<Protected roles={['super-admin']}><QaAudit57 /></Protected>} />
        <Route path="/qa58" element={<Protected roles={['super-admin']}><QaAudit58 /></Protected>} />
        <Route path="/qa59" element={<Protected roles={['super-admin']}><QaAudit59 /></Protected>} />
        <Route path="/qa60" element={<Protected roles={['super-admin']}><QaAudit60 /></Protected>} />
        <Route path="/qa61" element={<Protected roles={['super-admin']}><QaAudit61 /></Protected>} />
        <Route path="/qa63" element={<Protected roles={['super-admin']}><QaAudit63 /></Protected>} />
        <Route path="/qa64" element={<Protected roles={['super-admin']}><QaAudit64 /></Protected>} />
        <Route path="/qa65" element={<Protected roles={['super-admin']}><QaAudit65 /></Protected>} />
        <Route path="/qa66" element={<Protected roles={['super-admin']}><QaAudit66 /></Protected>} />
        <Route path="/qa67" element={<Protected roles={['super-admin']}><QaAudit67 /></Protected>} />
        </>)}

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
