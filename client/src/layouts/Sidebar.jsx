import { NavLink } from 'react-router'
import { X } from 'lucide-react'
import Brand from '@/components/Brand'
import { navigation, roleNames } from '@/routes/navigation'

export default function Sidebar({ role, open, onClose }) {
  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Tutup menu navigasi" onClick={onClose} />}
      <aside id="sidebar-navigation" className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand"><Brand /><button className="icon-button sidebar-close" aria-label="Tutup menu" onClick={onClose}><X size={20} /></button></div>
        <div className="workspace-label"><span>RUANG KERJA</span><strong>{roleNames[role]}</strong></div>
        <nav aria-label="Navigasi utama">
          <p className="nav-heading">MENU UTAMA</p>
          {navigation[role]?.map(({ label, path, icon: Icon, end }) => (
            <NavLink key={path} to={path} end={end} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'nav-active' : ''}`}>
              <Icon size={19} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer"><div className="sidebar-footer-mark"><GraduationMark /></div><div><strong>EduAssist</strong><span>Sistem bantuan pendidikan</span></div></div>
      </aside>
    </>
  )
}
function GraduationMark() {
  return <span aria-hidden="true">E</span>
}
