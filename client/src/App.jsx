import { Navigate, Route, Routes } from 'react-router'
import { useDispatch, useSelector } from 'react-redux'
import { useEffect } from 'react'
import { ErrorState, LoadingState } from '@/components/States'
import DashboardLayout from '@/layouts/DashboardLayout'
import LoginPage from '@/pages/LoginPage'
import AccessPage from '@/pages/AccessPage'
import ProtectedRoute from '@/routes/ProtectedRoute'
import RoleDashboard from '@/pages/RoleDashboard'
import ProfilePage from '@/pages/ProfilePage'
import ApplicationsPage from '@/pages/ApplicationsPage'
import ApplicationFormPage from '@/pages/ApplicationFormPage'
import ApplicationDetailPage from '@/pages/ApplicationDetailPage'
import StudentsPage from '@/pages/StudentsPage'
import RankingsPage from '@/pages/RankingsPage'
import { navigation, rolePaths } from '@/routes/navigation'
import { logout, restoreSession } from '@/store/authSlice'
import { getToken, TOKEN_KEY } from '@/utils/session'

export default function App() {
  const { status, user, error } = useSelector((state) => state.auth)
  const dispatch = useDispatch()

  useEffect(() => {
    const expire = (event) => {
      if (event.detail === getToken()) dispatch(logout('Sesi Anda telah berakhir. Silakan masuk kembali.'))
    }
    const syncSession = (event) => {
      if (event.key === TOKEN_KEY) dispatch(restoreSession())
    }
    window.addEventListener('eduassist:session-expired', expire)
    window.addEventListener('storage', syncSession)
    return () => {
      window.removeEventListener('eduassist:session-expired', expire)
      window.removeEventListener('storage', syncSession)
    }
  }, [dispatch])

  if (status === 'checking') return <div className="full-state"><LoadingState message="Memeriksa sesi Anda..." /></div>
  if (status === 'restore-error') return <div className="full-state"><ErrorState message={error} onRetry={() => dispatch(restoreSession())} /><button className="text-link" onClick={() => dispatch(logout())}>Kembali ke halaman masuk</button></div>

  return <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/tidak-diizinkan" element={<AccessPage unauthorized />} />
    <Route path="/" element={<Navigate to={user ? rolePaths[user.role] || '/tidak-diizinkan' : '/login'} replace />} />
    {Object.entries(navigation).map(([role, items]) => (
      <Route key={role} element={<ProtectedRoute role={role} />}>
        <Route element={<DashboardLayout />}>
          <Route path={items[0].path} element={<RoleDashboard role={role} />} />
          {role === 'STUDENT' && <>
            <Route path="/siswa/profil" element={<ProfilePage />} />
            <Route path="/siswa/pengajuan" element={<ApplicationsPage role={role} />} />
            <Route path="/siswa/pengajuan/baru" element={<ApplicationFormPage />} />
            <Route path="/siswa/pengajuan/:id" element={<ApplicationDetailPage role={role} />} />
            <Route path="/siswa/pengajuan/:id/perbaiki" element={<ApplicationFormPage />} />
          </>}
          {role === 'OPERATOR' && <>
            <Route path="/operator/siswa" element={<StudentsPage />} />
            <Route path="/operator/pengajuan" element={<ApplicationsPage role={role} />} />
            <Route path="/operator/pengajuan/:id" element={<ApplicationDetailPage role={role} />} />
          </>}
          {['ASSESSOR', 'ADMIN'].includes(role) && <>
            <Route path={rolePaths[role] + '/pengajuan'} element={<ApplicationsPage key={role + '-applications'} role={role} />} />
            <Route path={rolePaths[role] + '/pengajuan/:id'} element={<ApplicationDetailPage role={role} />} />
            <Route path={rolePaths[role] + '/ranking'} element={<RankingsPage role={role} />} />
          </>}
          {role === 'ASSESSOR' && <Route path="/asesor/survei" element={<ApplicationsPage key="survey-list" role={role} initialStatus="RECOMMENDED" title="Survei Rumah" />} />}
          {role === 'ADMIN' && <Route path="/admin/keputusan" element={<ApplicationsPage key="decision-list" role={role} initialStatus="SURVEY_COMPLETED" title="Keputusan Akhir" />} />}
        </Route>
      </Route>
    ))}
    <Route path="*" element={<AccessPage />} />
  </Routes>
}
