import { Menu, LogOut, ChevronRight } from 'lucide-react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { roleNames } from '@/routes/navigation'

export default function Navbar({ user, onMenu, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-left"><button className="icon-button mobile-menu" onClick={onMenu} aria-label="Buka menu navigasi" aria-controls="sidebar-navigation"><Menu size={21} /></button><span>Ruang kerja</span><ChevronRight size={15} /><strong>{roleNames[user.role]}</strong></div>
      <div className="navbar-right">
        <div className="user-avatar" aria-hidden="true">{user.email.charAt(0).toUpperCase()}</div>
        <div className="user-info"><strong title={user.email}>{user.email}</strong><span>{roleNames[user.role]}</span></div>
        <ConfirmDialog title="Keluar dari EduAssist?" description="Anda perlu masuk kembali untuk mengakses ruang kerja." confirmLabel="Ya, keluar" onConfirm={onLogout}
          trigger={<Button variant="ghost" className="logout-button" aria-label="Keluar"><LogOut size={18} /><span>Keluar</span></Button>} />
      </div>
    </header>
  )
}
