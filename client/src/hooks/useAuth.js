import { useDispatch, useSelector } from 'react-redux'
import { logout } from '@/store/authSlice'

export function useAuth() {
  const auth = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  return { ...auth, signOut: () => dispatch(logout()) }
}
