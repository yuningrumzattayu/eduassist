import { ArrowRight, BookOpenCheck, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '@/hooks/useAuth'
import PageHeader from '@/components/PageHeader'
import { navigation, roleNames } from '@/routes/navigation'

const introductions = {
  STUDENT: 'Pantau dan kelola pengajuan bantuan pendidikan Anda di satu tempat.',
  OPERATOR: 'Kelola data siswa dan tindak lanjuti pengajuan bantuan pendidikan.',
  ASSESSOR: 'Tinjau penilaian dan siapkan tindak lanjut survei bantuan pendidikan.',
  ADMIN: 'Pantau proses bantuan pendidikan dan tindak lanjuti keputusan sekolah.',
}

export default function HomePage() {
  const { user } = useAuth()
  const links = navigation[user.role].slice(1)
  return (
    <div className="page-stack">
      <PageHeader eyebrow={`RUANG KERJA ${roleNames[user.role].toUpperCase()}`} title="Beranda" description="Selamat datang kembali di EduAssist." />
      <section className="welcome-panel">
        <div><span className="welcome-kicker"><span className="online-dot" /> RUANG KERJA ANDA</span><h2>Halo, {user.email.split('@')[0]}</h2><p>{introductions[user.role]}</p><span className="role-chip">{roleNames[user.role]}</span></div>
        <div className="welcome-illustration" aria-hidden="true"><BookOpenCheck size={55} strokeWidth={1.35} /></div>
      </section>
      <div className="section-heading"><div><h2>Menu kerja</h2><p>Pilih menu untuk membuka halaman yang Anda perlukan.</p></div></div>
      <div className="quick-grid">
        {links.map(({ path, label, icon: Icon }) => <Link key={path} to={path} className="quick-card"><span className="quick-icon"><Icon size={22} /></span><div><h3>{label}</h3><p>Buka halaman {label.toLowerCase()}</p></div><ArrowRight className="quick-arrow" size={18} /></Link>)}
      </div>
      <div className="info-note"><ShieldCheck size={19} /><p>Akses menu disesuaikan dengan peran akun Anda.</p></div>
    </div>
  )
}
