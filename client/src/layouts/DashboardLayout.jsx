import { useState } from 'react'
import { Outlet } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, signOut } = useAuth()
  return <div className="app-shell"><Sidebar role={user.role} open={menuOpen} onClose={() => setMenuOpen(false)} /><div className="main-shell"><Navbar user={user} onMenu={() => setMenuOpen(true)} onLogout={signOut} /><main id="main-content" className="main-content"><Outlet /></main><footer className="app-footer">EduAssist <span>•</span> Sistem pengelolaan bantuan pendidikan</footer></div></div>
}
