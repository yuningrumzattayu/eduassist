import { Navigate, Outlet, useLocation } from 'react-router'
import { useSelector } from 'react-redux'
import { rolePaths } from './navigation'

export default function ProtectedRoute({ role }) {
  const { user } = useSelector((state) => state.auth)
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!rolePaths[user.role]) return <Navigate to="/tidak-diizinkan" replace />
  if (role && user.role !== role) return <Navigate to="/tidak-diizinkan" replace />
  return <Outlet />
}
