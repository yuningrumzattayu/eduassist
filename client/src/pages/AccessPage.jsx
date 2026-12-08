import { Link } from 'react-router'
import { ArrowLeft, ShieldAlert, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { rolePaths } from '@/routes/navigation'
import Brand from '@/components/Brand'

export default function AccessPage({ unauthorized = false }) {
  const { user } = useAuth()
  const Icon = unauthorized ? ShieldAlert : SearchX
  return <div className="access-page"><Brand /><div className="access-card"><span className="access-icon"><Icon size={27} /></span><p className="eyebrow">{unauthorized ? 'AKSES TERBATAS' : 'HALAMAN TIDAK DITEMUKAN'}</p><h1>{unauthorized ? 'Halaman tidak dapat diakses' : 'Halaman tidak ditemukan'}</h1><p>{unauthorized ? 'Akun Anda tidak memiliki izin untuk membuka halaman ini.' : 'Periksa kembali alamat halaman yang Anda tuju.'}</p><Button asChild><Link to={user ? rolePaths[user.role] || '/login' : '/login'}><ArrowLeft size={17} /> Kembali ke {user ? 'beranda' : 'login'}</Link></Button></div></div>
}
